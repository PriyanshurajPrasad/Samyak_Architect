import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, User } from 'lucide-react';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { formatDate } from '../../utils/formatters';

export const JournalArticleCard = ({
  article,
  basePath = '/journal',
  aspectClass = 'aspect-[16/10]',
  index = 0,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  if (!article) return null;

  const targetUrl = `${basePath}/${article.slug}`;
  const coverUrl = article.featuredImage?.url || ARCHITECTURAL_MEDIA.fallbackBlog;
  const readingMins = article.readingTimeMinutes || 1;

  return (
    <motion.article
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.2) }}
      className={`group flex h-full flex-col justify-between overflow-hidden border border-sand-beige/75 bg-pure-white transition-all duration-300 hover:border-warm-brown hover:shadow-card ${className}`}
    >
      <div>
        <Link
          to={targetUrl}
          className={`relative block overflow-hidden border-b border-sand-beige/55 bg-charcoal ${aspectClass} ${
            article.featuredImage?.contain ? 'p-3' : ''
          }`}
        >
          {article.featuredImage?.contain && (
            <>
              <img
                src={coverUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-xl"
              />
              <div className="absolute inset-0 bg-charcoal/55" aria-hidden="true" />
            </>
          )}
          <img
            src={coverUrl}
            alt={article.featuredImage?.alt || article.title}
            loading="lazy"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackBlog)}
            className={`relative z-10 h-full w-full transition-transform duration-700 ${
              article.featuredImage?.contain
                ? 'object-contain group-hover:scale-[1.02]'
                : 'object-cover group-hover:scale-105'
            }`}
          />
          {article.isDemo && (
            <span className="absolute right-3.5 top-3.5 z-20 border border-sand-beige/50 bg-charcoal/80 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-ivory-white backdrop-blur-sm">
              Sample Essay
            </span>
          )}
        </Link>

        <div className="p-6 sm:p-7">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-sand-beige/45 pb-3 text-[11px]">
            <span className="font-medium uppercase tracking-[0.18em] text-warm-brown">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-charcoal/65">
              <Clock className="h-3 w-3 text-warm-brown" aria-hidden="true" />
              {readingMins} min read
            </span>
          </div>

          <h3 className="font-serif text-2xl leading-snug text-dark-brown transition-colors group-hover:text-warm-brown">
            <Link to={targetUrl}>{article.title}</Link>
          </h3>

          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-charcoal/75">
            {article.shortDescription}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-sand-beige/50 bg-ivory-white/35 px-6 py-4 text-xs sm:px-7">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 truncate font-medium text-dark-brown">
            <User className="h-3 w-3 shrink-0 text-warm-brown" aria-hidden="true" />
            <span className="truncate">{article.author?.name || 'Editorial Team'}</span>
          </p>
          <p className="mt-0.5 text-[11px] text-charcoal/60">
            {formatDate(article.publishedAt || article.createdAt)}
          </p>
        </div>

        <Link
          to={targetUrl}
          className="inline-flex shrink-0 items-center gap-1.5 font-medium uppercase tracking-[0.18em] text-dark-brown transition-colors hover:text-warm-brown"
        >
          <span>Read More</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </motion.article>
  );
};
