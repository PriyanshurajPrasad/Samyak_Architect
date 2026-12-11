import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Maximize2 } from 'lucide-react';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';

export const ProjectCard = ({
  project,
  featuredLayout = false,
  aspectClass = '',
  className = '',
}) => {
  const imageUrl =
    project.coverImage?.url ||
    project.galleryImages?.[0]?.url ||
    ARCHITECTURAL_MEDIA.fallbackProject;

  const resolvedAspect =
    aspectClass || (featuredLayout ? 'aspect-[16/10]' : 'aspect-[4/3]');

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className={`group flex flex-col overflow-hidden border border-sand-beige/70 bg-pure-white transition-all duration-300 hover:border-warm-brown/70 hover:shadow-card ${className}`}
    >
      <Link
        to={`/projects/${project.slug}`}
        className={`relative block overflow-hidden bg-ivory-white ${resolvedAspect}`}
      >
        <img
          src={imageUrl}
          alt={project.coverImage?.alt || project.title}
          loading="lazy"
          onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent opacity-45 transition-opacity duration-300 group-hover:opacity-75"
          aria-hidden="true"
        />

        {/* Top badges */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span className="rounded-sm bg-ivory-white/95 px-3 py-1 text-[10px] font-medium uppercase tracking-editorial text-dark-brown">
            {project.category}
          </span>
          {project.isFeatured && (
            <span className="rounded-sm bg-dark-brown/95 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-ivory-white">
              Featured
            </span>
          )}
          {project.isDemo && (
            <span className="rounded-sm border border-sand-beige/80 bg-charcoal/85 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-sand-beige">
              Concept Project
            </span>
          )}
        </div>

        {/* Hover editorial overlay prompt */}
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-ivory-white opacity-0 transition-all duration-300 group-hover:opacity-100">
          <span className="text-[11px] uppercase tracking-editorial text-sand-beige">
            {project.specifications?.architecturalStyle || project.category}
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ivory-white/60 bg-charcoal/60 backdrop-blur-sm">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2 text-xs text-warm-brown">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {project.location}
            </span>
            {project.completionYear && (
              <span className="shrink-0 font-medium tracking-refined">
                {project.completionYear}
              </span>
            )}
          </div>

          <h3 className="font-serif text-2xl leading-snug text-dark-brown transition-colors group-hover:text-warm-brown sm:text-[1.65rem]">
            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-charcoal/75">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-sand-beige/45 pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-charcoal/65">
            {project.areaSqFt ? (
              <>
                <Maximize2 className="h-3 w-3 text-warm-brown" aria-hidden="true" />
                {Number(project.areaSqFt).toLocaleString()} sq. ft.
              </>
            ) : (
              ''
            )}
          </span>
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition-colors hover:text-warm-brown"
          >
            View Project
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
