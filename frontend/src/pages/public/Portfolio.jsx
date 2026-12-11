import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Search, X, Sparkles, Info } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { SkeletonLoader, EmptyState, ErrorState } from '../../components/common/FeedbackStates';
import { SecondaryButton } from '../../components/common/Buttons';
import { projectsApi } from '../../api/projects.api';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage } from '../../utils/formatters';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { DEMO_PROJECTS, ENABLE_DEMO_FALLBACK } from '../../data/demoProjects';

const FILTER_OPTIONS = [
  { label: 'All Projects', value: '' },
  { label: 'Residential', value: 'Residential' },
  { label: 'Commercial', value: 'Commercial' },
  { label: 'Interior', value: 'Interior' },
  { label: 'Exterior', value: 'Exterior' },
];

const getEditorialGridConfig = (index, total) => {
  if (total === 1) {
    return { colSpan: 'md:col-span-12', aspect: 'aspect-[16/9]' };
  }
  if (total === 2) {
    return index === 0
      ? { colSpan: 'md:col-span-7', aspect: 'aspect-[16/10]' }
      : { colSpan: 'md:col-span-5', aspect: 'aspect-[4/3]' };
  }
  const mod = index % 5;
  if (mod === 0) return { colSpan: 'md:col-span-7', aspect: 'aspect-[16/10]' };
  if (mod === 1) return { colSpan: 'md:col-span-5', aspect: 'aspect-[4/3]' };
  return { colSpan: 'md:col-span-4', aspect: 'aspect-[4/3]' };
};

export const Portfolio = () => {
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [hasBackendProjects, setHasBackendProjects] = useState(null);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let backendHasRecords = hasBackendProjects;
      if (backendHasRecords === null) {
        const probeRes = await projectsApi.getAll({ limit: 1 });
        backendHasRecords = (probeRes.pagination?.total ?? probeRes.data?.length ?? 0) > 0;
        setHasBackendProjects(backendHasRecords);
      }

      if (backendHasRecords) {
        const params = { page, limit: 10 };
        if (category) params.category = category;
        if (featuredOnly) params.featured = 'true';
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

        const res = await projectsApi.getAll(params);
        setProjects(res.data || []);
        setPagination(res.pagination || null);
        setUsingDemoData(false);
      } else if (ENABLE_DEMO_FALLBACK) {
        setUsingDemoData(true);
        setPagination(null);
      } else {
        setProjects([]);
        setPagination(null);
        setUsingDemoData(false);
      }
    } catch (err) {
      setUsingDemoData(false);
      setProjects([]);
      setError(extractApiErrorMessage(err, 'Failed to load portfolio projects.'));
    } finally {
      setLoading(false);
    }
  }, [page, category, featuredOnly, debouncedSearch, hasBackendProjects]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const filteredDemoProjects = useMemo(() => {
    if (!usingDemoData) return [];
    const term = debouncedSearch.trim().toLowerCase();
    return DEMO_PROJECTS.filter((item) => {
      if (category && item.category !== category) return false;
      if (featuredOnly && !item.isFeatured) return false;
      if (term) {
        const haystack = [
          item.title,
          item.location,
          item.category,
          item.shortDescription,
          item.specifications?.architecturalStyle,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [usingDemoData, category, featuredOnly, debouncedSearch]);

  const displayedProjects = usingDemoData ? filteredDemoProjects : projects;

  const resetFilters = () => {
    setCategory('');
    setFeaturedOnly(false);
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead
        title="Our Portfolio"
        description="Explore a curated collection of architectural residences, commercial spaces, and thoughtfully designed interiors."
      />

      {/* 1. PORTFOLIO EDITORIAL HERO */}
      <section className="relative flex min-h-[68vh] items-end overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.portfolioHeroVideo}
            poster={ARCHITECTURAL_MEDIA.heroVideoPoster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="Architectural portfolio showcase video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.heroVideoPoster}
            alt="Luxury architectural pavilion overlooking garden court"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.heroImage)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/55 to-charcoal/40"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-20">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-sand-beige">
            <Link to="/" className="uppercase tracking-editorial hover:text-ivory-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="uppercase tracking-editorial text-ivory-white">Portfolio</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              OUR PORTFOLIO
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-5xl lg:text-6xl">
              Spaces That Inspire. Designs That Endure.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
              Explore a curated collection of architectural residences, commercial spaces, and
              thoughtfully designed interiors.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#selected-works"
                className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition-colors duration-300 hover:bg-warm-brown"
              >
                Explore Projects
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#selected-works"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-sand-beige transition hover:text-ivory-white"
              >
                <span>Scroll to Works</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SELECTED WORKS & FILTERING */}
      <section id="selected-works" className="bg-ivory-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Portfolio Index"
              title="Selected Works"
              subtitle="Discover our approach to thoughtful architecture and timeless design."
            />
            {usingDemoData && (
              <div className="inline-flex items-center gap-2 self-start rounded-sm border border-sand-beige bg-pure-white px-4 py-2 text-xs text-dark-brown">
                <Info className="h-3.5 w-3.5 shrink-0 text-warm-brown" />
                <span>Showing illustrative Concept Projects for studio preview</span>
              </div>
            )}
          </div>

          {/* Filter Navigation & Search */}
          <div className="mb-12 flex flex-col gap-5 border-y border-sand-beige/70 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
              role="tablist"
              aria-label="Project categories"
            >
              {FILTER_OPTIONS.map((opt) => {
                const isActive = category === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setCategory(opt.value);
                      setPage(1);
                    }}
                    className={`relative shrink-0 rounded-sm px-4 py-2.5 text-xs uppercase tracking-refined transition-colors ${
                      isActive
                        ? 'text-ivory-white'
                        : 'border border-sand-beige/75 bg-pure-white text-charcoal hover:border-warm-brown hover:text-dark-brown'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="portfolio-category-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-sm bg-dark-brown"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[230px] flex-1 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search title, city, or style..."
                  aria-label="Search projects"
                  className="w-full rounded-sm border border-sand-beige bg-pure-white py-2.5 pl-9 pr-8 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-dark-brown focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal/50 hover:text-dark-brown"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setFeaturedOnly((prev) => !prev);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-sm px-4 py-2.5 text-xs uppercase tracking-refined transition ${
                  featuredOnly
                    ? 'bg-warm-brown text-pure-white'
                    : 'border border-sand-beige bg-pure-white text-dark-brown hover:border-warm-brown'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {featuredOnly ? 'Featured Only' : 'All Works'}
              </button>
            </div>
          </div>

          {/* Grid Content */}
          {loading ? (
            <SkeletonLoader count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchProjects} />
          ) : displayedProjects.length === 0 ? (
            <EmptyState
              title="No projects match this selection"
              description="Try choosing another architectural category or clearing your search keywords."
              action={<SecondaryButton onClick={resetFilters}>Reset Filters</SecondaryButton>}
            />
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${category}-${featuredOnly}-${debouncedSearch}-${page}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 gap-8 md:grid-cols-12"
                >
                  {displayedProjects.map((project, idx) => {
                    const { colSpan, aspect } = getEditorialGridConfig(
                      idx,
                      displayedProjects.length
                    );
                    return (
                      <div key={project._id} className={colSpan}>
                        <ProjectCard
                          project={project}
                          aspectClass={aspect}
                          className="h-full"
                        />
                      </div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {!usingDemoData && <Pagination pagination={pagination} onPageChange={setPage} />}
            </>
          )}
        </div>
      </section>

      {/* 3. BOTTOM CTA */}
      <section className="border-t border-sand-beige/60 bg-pure-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 overflow-hidden border border-sand-beige/80 bg-charcoal text-ivory-white lg:grid-cols-12"
          >
            {/* Left Architectural Image Canvas */}
            <div className="group relative min-h-[300px] overflow-hidden bg-dark-brown sm:min-h-[360px] lg:col-span-5 lg:min-h-full">
              <img
                src={ARCHITECTURAL_MEDIA.heroImage}
                alt="Luxury contemporary villa exterior with warm evening illumination"
                loading="lazy"
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.aboutStudio)}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-charcoal/25 lg:to-charcoal"
                aria-hidden="true"
              />
              <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
                <span className="inline-flex w-fit border border-sand-beige/40 bg-charcoal/75 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory-white backdrop-blur-sm">
                  Residential &bull; Commercial &bull; Interiors
                </span>
                <p className="max-w-xs text-xs leading-relaxed text-sand-beige lg:hidden">
                  Bespoke architectural commissions crafted around climate, light, and enduring
                  craftsmanship.
                </p>
              </div>
            </div>

            {/* Right Editorial Commission Panel */}
            <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-7 lg:p-14">
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.22em] text-sand-beige">
                  Commission Your Space
                </p>
                <h2 className="font-serif text-3xl leading-[1.08] text-ivory-white sm:text-4xl lg:text-5xl">
                  Have a Project in Mind?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sand-beige/90 sm:text-base">
                  From residential villas and commercial headquarters to bespoke interior remodeling,
                  book a consultation to discuss your site, spatial goals, and vision.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { code: '01', label: 'Residential Villas & Homes' },
                    { code: '02', label: 'Commercial & Studio Spaces' },
                    { code: '03', label: 'Bespoke Interior Design' },
                    { code: '04', label: 'Exterior & Renovation Concepts' },
                  ].map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center gap-3.5 border border-sand-beige/25 bg-dark-brown/40 px-4 py-3"
                    >
                      <span className="font-serif text-lg text-warm-brown">{item.code}</span>
                      <span className="text-xs uppercase tracking-[0.14em] text-ivory-white/90">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-sand-beige/20 pt-7">
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2.5 bg-warm-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-ivory-white hover:text-dark-brown"
                >
                  Book Consultation
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 border border-sand-beige/55 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:border-ivory-white hover:bg-ivory-white hover:text-dark-brown"
                >
                  Discuss Your Project
                </Link>
                <Link
                  to="/services"
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-sand-beige transition hover:text-ivory-white"
                >
                  Explore Services
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};
