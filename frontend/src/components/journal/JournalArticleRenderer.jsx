import { Fragment } from 'react';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';

const slugifyHeading = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

/**
 * Extracts structured blocks and heading items for automated Table of Contents generation.
 */
export const parseArticleContent = (rawContent = '', inlineImages = []) => {
  const lines = String(rawContent || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const headings = [];
  const usedIds = new Map();

  const makeHeadingId = (title) => {
    const base = slugifyHeading(title) || 'section';
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  let paragraphBuffer = [];
  let listBuffer = null;

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphBuffer.join(' ') });
      paragraphBuffer = [];
    }
  };

  const flushList = () => {
    if (listBuffer && listBuffer.items.length > 0) {
      blocks.push(listBuffer);
      listBuffer = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    // Markdown image: ![alt](url)
    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      flushParagraph();
      flushList();
      const [altPart, captionPart] = imageMatch[1].split('|').map((s) => s.trim());
      blocks.push({
        type: 'image',
        url: imageMatch[2].trim(),
        alt: altPart || 'Architectural detail',
        caption: captionPart || altPart || '',
      });
      continue;
    }

    // Subheadings
    if (line.startsWith('## ')) {
      flushParagraph();
      flushList();
      const text = line.slice(3).trim();
      const id = makeHeadingId(text);
      headings.push({ id, text, level: 2 });
      blocks.push({ type: 'heading', level: 2, id, text });

      const matchedFigure = inlineImages.find(
        (fig) => fig.afterHeading && fig.afterHeading.toLowerCase() === text.toLowerCase()
      );
      if (matchedFigure) {
        blocks.push({
          type: 'image',
          url: matchedFigure.url,
          alt: matchedFigure.alt || text,
          caption: matchedFigure.caption || '',
        });
      }
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      flushList();
      const text = line.slice(4).trim();
      const id = makeHeadingId(text);
      headings.push({ id, text, level: 3 });
      blocks.push({ type: 'heading', level: 3, id, text });
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'quote',
        text: line.slice(2).trim().replace(/^["""]|["""]$/g, ''),
      });
      continue;
    }

    // Bullet list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      if (!listBuffer || listBuffer.type !== 'ul') {
        flushList();
        listBuffer = { type: 'ul', items: [] };
      }
      listBuffer.items.push(line.slice(2).trim());
      continue;
    }

    // Ordered list
    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph();
      if (!listBuffer || listBuffer.type !== 'ol') {
        flushList();
        listBuffer = { type: 'ol', items: [] };
      }
      listBuffer.items.push(orderedMatch[1].trim());
      continue;
    }

    flushList();
    paragraphBuffer.push(line);
  }

  flushParagraph();
  flushList();

  return { blocks, headings };
};

const renderInlineFormatting = (text = '') => {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-dark-brown">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
};

export const JournalArticleRenderer = ({ blocks = [] }) => {
  return (
    <div className="space-y-6">
      {blocks.map((block, idx) => {
        if (block.type === 'heading' && block.level === 2) {
          return (
            <h2
              key={block.id || idx}
              id={block.id}
              className="scroll-mt-28 border-t border-sand-beige/55 pt-8 font-serif text-2xl leading-snug text-dark-brown first:border-t-0 first:pt-0 sm:text-3xl"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === 'heading' && block.level === 3) {
          return (
            <h3
              key={block.id || idx}
              id={block.id}
              className="scroll-mt-28 pt-3 font-serif text-xl leading-snug text-dark-brown sm:text-2xl"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="my-8 border-l-2 border-warm-brown bg-ivory-white/60 px-6 py-5 font-serif text-xl italic leading-relaxed text-dark-brown sm:px-8 sm:text-2xl"
            >
              &ldquo;{block.text}&rdquo;
            </blockquote>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx} className="space-y-3 pl-1">
              {block.items.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-base leading-relaxed text-charcoal/85"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-warm-brown"
                  />
                  <span>{renderInlineFormatting(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={idx} className="space-y-3 pl-1">
              {block.items.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3.5 text-base leading-relaxed text-charcoal/85"
                >
                  <span className="mt-0.5 font-serif text-base font-medium text-warm-brown">
                    {String(i + 1).padStart(2, '0')}.
                  </span>
                  <span>{renderInlineFormatting(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === 'image') {
          return (
            <figure
              key={idx}
              className="my-8 overflow-hidden border border-sand-beige bg-ivory-white"
            >
              <img
                src={block.url}
                alt={block.alt}
                loading="lazy"
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackBlog)}
                className="aspect-[16/10] w-full object-cover"
              />
              {block.caption && (
                <figcaption className="border-t border-sand-beige/60 px-4 py-3 text-xs italic text-charcoal/70">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        return (
          <p key={idx} className="text-base leading-[1.85] text-charcoal/85">
            {renderInlineFormatting(block.text)}
          </p>
        );
      })}
    </div>
  );
};
