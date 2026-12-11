import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, User, Calendar } from 'lucide-react';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { formatDate } from '../../utils/formatters';

export const FeaturedArticle = ({ article, basePath = '/journal' }) => {
  const prefersReducedMotion = useReducedMotion();
  if (!article) return null;

  const targetUrl = `${basePath}/${article.slug}`;
  const coverUrl = article.featuredImage?.url || ARCHITECTURAL_MEDIA.fallbackBlog;
  const readingMins = article.readingTimeMinutes || 5;

  return (
    <motion.article
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className="group grid grid-cols-1 overflow-hidden border border-sand-beige/80 bg-pure-white shadow-sm lg:grid-cols-12"
    >
      {/* Dominant Architectural Cover Image (7 cols) */}
      <Link
        to={targetUrl}
        className={`relative block h-[320px] overflow-hidden bg-charcoal sm:h-[400px] lg:col-span-7 lg:h-[480px] ${
          article.featuredImage?.contain ? 'p-4 sm:p-6' : ''
        }`}
      >
        {article.featuredImage?.contain && (
          <>
            <img
              src={coverUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
            />
            <div className="absolute inset-0 bg-charcoal/55" aria-hidden="true" />
          </>
        )}
        <img
          src={coverUrl}
          alt={article.featuredImage?.alt || article.title}
          onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackBlog)}
          className={`relative z-10 h-full w-full transition-transform duration-700 ${
            article.featuredImage?.contain
              ? 'object-contain drop-shadow-2xl group-hover:scale-[1.02]'
              : 'object-cover group-hover:scale-[1.03]'
          }`}
        />
        {!article.featuredImage?.contain && (
          <div
            className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent"
            aria-hidden="true"
          />
        )}
        <div className="absolute left-5 top-5 z-20 flex flex-wrap items-center gap-2">
          <span className="border border-sand-beige/50 bg-ivory-white/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-dark-brown backdrop-blur-sm">
            Editor&apos;s Selection
          </span>
          {article.isDemo && (
            <span className="border border-sand-beige/40 bg-charcoal/80 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-sand-beige backdrop-blur-sm">
              Sample Essay
            </span>
          )}
        </div>
      </Link>

      {/* Editorial Brief Panel (5 cols) */}
      <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5 lg:p-12">
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-sand-beige/55 pb-4 text-xs">
            <span className="font-medium uppercase tracking-[0.2em] text-warm-brown">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-charcoal/65">
              <Clock className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              {readingMins} min read
            </span>
          </div>

          <h3 className="font-serif text-3xl leading-[1.15] text-dark-brown transition-colors group-hover:text-warm-brown sm:text-4xl">
            <Link to={targetUrl}>{article.title}</Link>
          </h3>

          <p className="mt-5 text-sm leading-relaxed text-charcoal/80 sm:text-base">
            {article.shortDescription}
          </p>

          {article.tags?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {article.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="border border-sand-beige/80 bg-ivory-white px-2.5 py-1 text-[10px] uppercase tracking-refined text-dark-brown"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 space-y-6 border-t border-sand-beige/60 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-charcoal/70">
            <span className="inline-flex items-center gap-2 font-medium text-dark-brown">
              <User className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              {article.author?.name || 'Editorial Team'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              {formatDate(article.publishedAt || article.createdAt)}
            </span>
          </div>

          <Link
            to={targetUrl}
            className="inline-flex w-full items-center justify-between bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
          >
            <span>Read Article</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
