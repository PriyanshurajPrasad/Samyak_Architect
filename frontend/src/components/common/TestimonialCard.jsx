import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Quote, ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import {
  ARCHITECTURAL_MEDIA,
  handleImageFallback,
  INLINE_SVG_FALLBACK,
} from '../../utils/mediaFallbacks';
import { formatDate } from '../../utils/formatters';

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

export const TestimonialCard = ({
  testimonial,
  projectImageMap = {},
  aspectClass = 'aspect-[16/10]',
  className = '',
}) => {
  const rating = Number(testimonial.rating) || 0;
  const related = testimonial.relatedProject;
  const projectCover =
    testimonial.projectImageUrl || (related?.slug ? projectImageMap[related.slug] : null);
  const projectTitle = testimonial.projectTitle || related?.title;
  const projectCategory = testimonial.projectCategory || related?.category;
  const location = testimonial.location;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4 }}
      className={`group flex h-full flex-col justify-between overflow-hidden border border-sand-beige/75 bg-pure-white transition-all duration-300 hover:border-warm-brown hover:shadow-card ${className}`}
    >
      <div>
        {projectCover && (
          <div
            className={`relative overflow-hidden border-b border-sand-beige/60 bg-charcoal ${aspectClass}`}
          >
            {related?.slug ? (
              <Link to={`/projects/${related.slug}`} className="block h-full w-full">
                <img
                  src={projectCover}
                  alt={projectTitle || 'Architectural project'}
                  loading="lazy"
                  onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </Link>
            ) : (
              <img
                src={projectCover}
                alt={projectTitle || 'Architectural project'}
                loading="lazy"
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}

            {testimonial.isDemo && (
              <span className="absolute right-3.5 top-3.5 border border-sand-beige/60 bg-charcoal/80 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-ivory-white backdrop-blur-sm">
                Sample Review
              </span>
            )}
          </div>
        )}

        <div className="p-6 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-sand-beige/45 pb-3.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
              {projectCategory || 'Client Perspective'}
            </span>

            <div className="flex items-center gap-2">
              {!projectCover && testimonial.isDemo && (
                <span className="border border-sand-beige bg-ivory-white px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-dark-brown">
                  Sample
                </span>
              )}
              {rating > 0 && (
                <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < rating ? 'fill-warm-brown text-warm-brown' : 'text-sand-beige'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <blockquote className="border-l-2 border-warm-brown/65 pl-4 font-serif text-lg italic leading-relaxed text-charcoal/90 sm:text-[1.2rem]">
            &ldquo;{testimonial.content}&rdquo;
          </blockquote>
        </div>
      </div>

      <div className="space-y-4 border-t border-sand-beige/50 bg-ivory-white/30 px-6 pb-6 pt-5 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {testimonial.clientImage?.url && !testimonial.isDemo ? (
              <img
                src={testimonial.clientImage.url}
                alt={testimonial.clientName}
                loading="lazy"
                onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                className="h-11 w-11 rounded-full border border-sand-beige object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand-beige bg-pure-white font-serif text-sm font-semibold tracking-wider text-dark-brown"
              >
                {getInitials(testimonial.clientName)}
              </div>
            )}
            <div>
              <p className="font-serif text-base font-medium text-dark-brown">
                {testimonial.clientName}
              </p>
              {location ? (
                <p className="inline-flex items-center gap-1 text-xs text-charcoal/65">
                  <MapPin className="h-3 w-3 text-warm-brown" aria-hidden="true" />
                  {location}
                </p>
              ) : (
                testimonial.clientDesignation && (
                  <p className="text-xs text-charcoal/65">{testimonial.clientDesignation}</p>
                )
              )}
            </div>
          </div>

          {testimonial.createdAt && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-charcoal/55">
              <Calendar className="h-3 w-3 text-warm-brown" aria-hidden="true" />
              {formatDate(testimonial.createdAt)}
            </span>
          )}
        </div>

        {projectTitle && (
          <div className="flex items-center justify-between gap-3 border border-sand-beige/65 bg-pure-white px-3.5 py-2.5 text-xs">
            <span className="truncate font-medium text-dark-brown">{projectTitle}</span>
            {related?.slug && (
              <Link
                to={`/projects/${related.slug}`}
                className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium uppercase tracking-[0.18em] text-warm-brown transition hover:text-dark-brown"
              >
                Case Study
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
};
