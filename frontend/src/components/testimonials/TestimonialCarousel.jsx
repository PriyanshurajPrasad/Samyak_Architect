import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Pause, Play, Quote, Star } from 'lucide-react';
import {
  ARCHITECTURAL_MEDIA,
  handleImageFallback,
  INLINE_SVG_FALLBACK,
} from '../../utils/mediaFallbacks';

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

export const TestimonialCarousel = ({ testimonials = [], projectImageMap = {} }) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = testimonials.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  useEffect(() => {
    if (count <= 1 || isPaused || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6500);
    return () => clearInterval(timer);
  }, [count, isPaused, prefersReducedMotion]);

  if (count === 0) return null;

  const current = testimonials[activeIndex] || testimonials[0];
  const rating = Number(current.rating) || 0;
  const projectSlug = current.relatedProject?.slug;
  const projectImage =
    current.projectImageUrl ||
    (projectSlug ? projectImageMap[projectSlug] : null) ||
    ARCHITECTURAL_MEDIA.aboutStudio;
  const projectTitle = current.projectTitle || current.relatedProject?.title;
  const projectCategory = current.projectCategory || current.relatedProject?.category;
  const progressPercent = ((activeIndex + 1) / count) * 100;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div className="overflow-hidden border border-sand-beige bg-pure-white shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Project Preview & Playback Column */}
        <div className="flex flex-col justify-between border-b border-sand-beige/75 bg-ivory-white/55 p-6 sm:p-8 lg:col-span-4 lg:border-b-0 lg:border-r">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Story {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(count).padStart(2, '0')}
              </span>
              <div className="h-1 w-16 overflow-hidden bg-sand-beige/65">
                <div
                  className="h-full bg-dark-brown transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`thumb-${current._id || activeIndex}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="overflow-hidden border border-sand-beige bg-charcoal">
                  <img
                    src={projectImage}
                    alt={projectTitle || 'Architectural commission showcase'}
                    loading="lazy"
                    onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>

                {(projectTitle || current.location) && (
                  <div className="mt-4">
                    {projectTitle && (
                      <p className="font-serif text-lg leading-snug text-dark-brown">
                        {projectTitle}
                      </p>
                    )}
                    {current.location && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-charcoal/70">
                        <MapPin className="h-3 w-3 text-warm-brown" />
                        {current.location}
                      </p>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {count > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-sand-beige/60 pt-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous testimonial"
                  className="inline-flex h-10 w-10 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next testimonial"
                  className="inline-flex h-10 w-10 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume automatic rotation' : 'Pause automatic rotation'}
                className="inline-flex items-center gap-2 border border-sand-beige bg-pure-white px-3.5 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-dark-brown transition hover:border-warm-brown"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3 w-3" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>Auto</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Editorial Quote Stage */}
        <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-8 lg:p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={current._id || activeIndex}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -12 }}
              transition={{ duration: 0.3 }}
              drag={count > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_e, info) => {
                if (info.offset.x > 60) goPrev();
                if (info.offset.x < -60) goNext();
              }}
              className="flex h-full flex-col justify-between space-y-8"
            >
              <div>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-sand-beige/55 pb-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Quote className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown">
                      {projectCategory || 'Client Perspective'}
                    </span>
                    {current.isDemo && (
                      <span className="border border-sand-beige bg-ivory-white px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-dark-brown">
                        Sample Review
                      </span>
                    )}
                  </div>

                  {rating > 0 && (
                    <div className="flex items-center gap-1" aria-label={`Rated ${rating} out of 5`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx < rating ? 'fill-warm-brown text-warm-brown' : 'text-sand-beige'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <blockquote className="font-serif text-2xl italic leading-[1.45] text-dark-brown sm:text-3xl lg:text-[1.95rem]">
                  &ldquo;{current.content}&rdquo;
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-sand-beige/55 pt-6">
                <div className="flex items-center gap-4">
                  {current.clientImage?.url && !current.isDemo ? (
                    <img
                      src={current.clientImage.url}
                      alt={current.clientName}
                      loading="lazy"
                      onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                      className="h-12 w-12 rounded-full border border-sand-beige object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-dark-brown font-serif text-base font-medium tracking-wider text-ivory-white"
                    >
                      {getInitials(current.clientName)}
                    </div>
                  )}
                  <div>
                    <p className="font-serif text-lg font-medium text-dark-brown">
                      {current.clientName}
                    </p>
                    <p className="text-xs text-charcoal/70">
                      {[projectCategory, current.location].filter(Boolean).join(' • ') ||
                        current.clientDesignation}
                    </p>
                  </div>
                </div>

                {projectSlug && (
                  <Link
                    to={`/projects/${projectSlug}`}
                    className="inline-flex items-center gap-1.5 border border-sand-beige bg-ivory-white/60 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-dark-brown transition hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                  >
                    <span>View Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {count > 1 && (
            <div
              className="mt-8 flex w-full items-center gap-1.5"
              role="tablist"
              aria-label="Slide indicators"
            >
              {testimonials.map((t, idx) => (
                <button
                  key={t._id || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`View testimonial ${idx + 1} by ${t.clientName}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 flex-1 transition-colors duration-300 ${
                    idx === activeIndex ? 'bg-dark-brown' : 'bg-sand-beige/70 hover:bg-warm-brown'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
