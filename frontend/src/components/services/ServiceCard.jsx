import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock } from 'lucide-react';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';

export const ServiceCard = ({
  service,
  index = 0,
  aspectClass = 'aspect-[16/10]',
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [videoError, setVideoError] = useState(false);

  const imageUrl =
    service.coverImage?.url ||
    service.galleryImages?.[0]?.url ||
    ARCHITECTURAL_MEDIA.fallbackService;

  const cardVideoUrl = service.cardVideoUrl || '';
  const showVideo = Boolean(cardVideoUrl && !prefersReducedMotion && !videoError);

  const serviceNumber =
    service.serviceNumber || String(index + 1).padStart(2, '0');

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className={`group flex flex-col overflow-hidden border border-sand-beige/75 bg-pure-white transition-all duration-300 hover:border-warm-brown/75 hover:shadow-card ${className}`}
    >
      <Link
        to={`/services/${service.slug}`}
        className={`relative block overflow-hidden bg-ivory-white ${aspectClass}`}
      >
        {showVideo ? (
          <video
            src={cardVideoUrl}
            poster={imageUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoError(true)}
            aria-label={`${service.name} preview video`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <img
            src={imageUrl}
            alt={service.coverImage?.alt || service.name}
            loading="lazy"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackService)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-charcoal/10 to-transparent opacity-50 transition-opacity duration-300 group-hover:opacity-75"
          aria-hidden="true"
        />

        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-sm bg-ivory-white/95 px-3 py-1 font-serif text-sm font-medium tracking-wider text-dark-brown">
            {serviceNumber}
          </span>
          {service.isDemo && (
            <span className="rounded-sm border border-sand-beige/70 bg-charcoal/85 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-sand-beige">
              Sample Scope
            </span>
          )}
        </div>

        {service.estimatedDuration && (
          <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-sm bg-charcoal/75 px-3 py-1 text-[11px] text-ivory-white backdrop-blur-sm">
            <Clock className="h-3 w-3 text-sand-beige" aria-hidden="true" />
            <span>{service.estimatedDuration}</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <h3 className="font-serif text-2xl leading-snug text-dark-brown transition-colors group-hover:text-warm-brown sm:text-[1.65rem]">
            <Link to={`/services/${service.slug}`}>{service.name}</Link>
          </h3>
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-charcoal/75">
            {service.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-sand-beige/45 pt-4">
          <Link
            to={`/services/${service.slug}`}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-dark-brown transition-colors hover:text-warm-brown"
          >
            Explore Service
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
