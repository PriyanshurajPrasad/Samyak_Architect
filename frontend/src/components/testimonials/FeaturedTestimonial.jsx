import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Quote, Star, ArrowUpRight, MapPin } from 'lucide-react';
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

export const FeaturedTestimonial = ({ testimonial, projectMetaMap = {} }) => {
  if (!testimonial) return null;

  const related = testimonial.relatedProject;
  const projectMeta = related?.slug ? projectMetaMap[related.slug] : null;
  const projectImage =
    testimonial.projectImageUrl ||
    projectMeta?.coverImage?.url ||
    ARCHITECTURAL_MEDIA.aboutStudio;
  const projectTitle = testimonial.projectTitle || related?.title;
  const projectCategory = testimonial.projectCategory || related?.category;
  const location = testimonial.location || projectMeta?.location;
  const rating = Number(testimonial.rating) || 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
      className="grid grid-cols-1 overflow-hidden border border-sand-beige/80 bg-dark-brown text-ivory-white shadow-sm lg:grid-cols-12"
    >
      {/* Left Architectural Quote & Attribution Canvas */}
      <div className="flex flex-col justify-between p-8 sm:p-11 lg:col-span-7 lg:p-14">
        <div>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-sand-beige/20 pb-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-sand-beige/30 bg-charcoal/40 text-warm-brown">
                <Quote className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                Featured Perspective
              </span>
              {testimonial.isDemo && (
                <span className="border border-sand-beige/40 bg-charcoal/55 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-sand-beige">
                  Sample Review
                </span>
              )}
            </div>

            {rating > 0 && (
              <div
                className="flex items-center gap-2 border border-sand-beige/25 bg-charcoal/35 px-3 py-1"
                aria-label={`Rated ${rating} out of 5`}
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < rating ? 'fill-warm-brown text-warm-brown' : 'text-sand-beige/30'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-medium tracking-wider text-sand-beige">
                  {rating}.0
                </span>
              </div>
            )}
          </div>

          <blockquote className="border-l-2 border-warm-brown pl-6 font-serif text-2xl italic leading-[1.45] text-ivory-white sm:text-3xl lg:text-[2.1rem]">
            &ldquo;{testimonial.content}&rdquo;
          </blockquote>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-6 border-t border-sand-beige/20 pt-7 sm:flex-row sm:items-end">
          <div className="flex items-center gap-4">
            {testimonial.clientImage?.url && !testimonial.isDemo ? (
              <img
                src={testimonial.clientImage.url}
                alt={testimonial.clientName}
                loading="lazy"
                onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                className="h-14 w-14 rounded-full border border-sand-beige/50 object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-sand-beige/45 bg-charcoal/50 font-serif text-lg font-medium tracking-wider text-ivory-white"
              >
                {getInitials(testimonial.clientName)}
              </div>
            )}

            <div>
              <p className="font-serif text-2xl leading-tight text-ivory-white">
                {testimonial.clientName}
              </p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-sand-beige">
                {projectCategory || testimonial.clientDesignation || 'Client'}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-sand-beige/80">
                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-warm-brown" />
                    {location}
                  </span>
                )}
                {testimonial.createdAt && (
                  <span className="border-l border-sand-beige/30 pl-3">
                    {formatDate(testimonial.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {related?.slug && (
            <Link
              to={`/projects/${related.slug}`}
              className="inline-flex items-center gap-2 self-start bg-ivory-white px-5 py-3 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-sand-beige sm:self-auto"
            >
              View Project
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Right Framed Architectural Project Showcase */}
      <div className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden bg-charcoal p-4 sm:p-6 lg:col-span-5">
        <img
          src={projectImage}
          alt={projectTitle || 'Architectural commission'}
          loading="lazy"
          onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/15 to-transparent"
          aria-hidden="true"
        />

        {(projectTitle || projectCategory) && (
          <div className="relative z-10 border border-sand-beige/40 bg-ivory-white/95 p-5 text-dark-brown backdrop-blur-sm">
            {projectCategory && (
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                {projectCategory}
              </p>
            )}
            <div className="mt-1 flex items-end justify-between gap-4">
              <div>
                {projectTitle && (
                  <p className="font-serif text-xl leading-snug text-dark-brown sm:text-2xl">
                    {projectTitle}
                  </p>
                )}
                {location && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-charcoal/75">
                    <MapPin className="h-3 w-3 text-warm-brown" />
                    {location}
                  </p>
                )}
              </div>
              {related?.slug && (
                <Link
                  to={`/projects/${related.slug}`}
                  aria-label={`Explore ${projectTitle || 'project'}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
};
