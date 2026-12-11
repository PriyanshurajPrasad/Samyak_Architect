import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Play, Info } from 'lucide-react';
import { testimonialsApi } from '../../api/testimonials.api';
import { projectsApi } from '../../api/projects.api';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { TestimonialCard } from '../../components/common/TestimonialCard';
import { FeaturedTestimonial } from '../../components/testimonials/FeaturedTestimonial';
import { TestimonialCarousel } from '../../components/testimonials/TestimonialCarousel';
import { ShareExperienceForm } from '../../components/testimonials/ShareExperienceForm';
import { Modal } from '../../components/common/Modal';
import { VideoPlayer } from '../../components/common/MediaGallery';
import { SecondaryButton } from '../../components/common/Buttons';
import { SkeletonLoader, EmptyState, ErrorState } from '../../components/common/FeedbackStates';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { extractApiErrorMessage } from '../../utils/formatters';
import {
  DEMO_TESTIMONIALS,
  ENABLE_DEMO_TESTIMONIALS,
  TESTIMONIAL_FILTER_OPTIONS,
} from '../../data/demoTestimonials';

const matchesTestimonialFilter = (item, activeFilter) => {
  if (!activeFilter || activeFilter === 'All Reviews') return true;
  if (item.filterGroup && item.filterGroup === activeFilter) return true;
  const text = [
    item.projectCategory,
    item.clientDesignation,
    item.relatedProject?.category,
    item.projectTitle,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return text.includes(activeFilter.toLowerCase());
};

const getTestimonialGridConfig = (index, total) => {
  if (total === 1) return { colSpan: 'md:col-span-12', aspect: 'h-72 sm:h-96' };
  if (total === 2) {
    return index === 0
      ? { colSpan: 'md:col-span-7', aspect: 'h-64 sm:h-80' }
      : { colSpan: 'md:col-span-5', aspect: 'h-64 sm:h-80' };
  }
  if (total % 3 === 2 && index < 2) {
    return index === 0
      ? { colSpan: 'md:col-span-7', aspect: 'h-64 sm:h-80' }
      : { colSpan: 'md:col-span-5', aspect: 'h-64 sm:h-80' };
  }
  if (total % 3 === 1 && index < 4) {
    if (index === 0) return { colSpan: 'md:col-span-7', aspect: 'h-64 sm:h-80' };
    if (index === 1) return { colSpan: 'md:col-span-5', aspect: 'h-64 sm:h-80' };
    if (index === 2) return { colSpan: 'md:col-span-5', aspect: 'h-64 sm:h-80' };
    return { colSpan: 'md:col-span-7', aspect: 'h-64 sm:h-80' };
  }
  return { colSpan: 'md:col-span-4', aspect: 'aspect-[4/3]' };
};

export const ClientPerspectives = () => {
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [testimonials, setTestimonials] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All Reviews');
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [activeVideoModal, setActiveVideoModal] = useState(null);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [testRes, projRes] = await Promise.all([
        testimonialsApi.getAll({ page: 1, limit: 12 }),
        projectsApi.getAll({ limit: 50 }).catch(() => ({ data: [] })),
      ]);

      const realItems = testRes.data || [];
      setProjects(projRes.data || []);

      if (realItems.length > 0) {
        setTestimonials(realItems);
        setPagination(testRes.pagination || null);
        setUsingDemoData(false);
      } else if (ENABLE_DEMO_TESTIMONIALS) {
        setTestimonials(DEMO_TESTIMONIALS);
        setPagination(null);
        setUsingDemoData(true);
      } else {
        setTestimonials([]);
        setPagination(null);
        setUsingDemoData(false);
      }
      setPage(1);
    } catch (err) {
      setUsingDemoData(false);
      setTestimonials([]);
      setError(extractApiErrorMessage(err, 'Unable to load client testimonials.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleLoadMore = async () => {
    if (usingDemoData || !pagination?.hasNextPage || loadingMore) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await testimonialsApi.getAll({ page: nextPage, limit: 12 });
      setTestimonials((prev) => [...prev, ...(res.data || [])]);
      setPagination(res.pagination || null);
      setPage(nextPage);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load additional testimonials.'));
    } finally {
      setLoadingMore(false);
    }
  };

  const projectMetaMap = useMemo(() => {
    const map = {};
    for (const p of projects) {
      if (p?.slug) map[p.slug] = p;
    }
    return map;
  }, [projects]);

  const projectImageMap = useMemo(() => {
    const map = {};
    for (const p of projects) {
      if (p?.slug && p.coverImage?.url) {
        map[p.slug] = p.coverImage.url;
      }
    }
    return map;
  }, [projects]);

  const featuredTestimonial = useMemo(() => {
    if (testimonials.length === 0) return null;
    return testimonials.find((t) => t.isFeatured) || testimonials[0];
  }, [testimonials]);

  const filteredTestimonials = useMemo(() => {
    return testimonials.filter((item) => matchesTestimonialFilter(item, activeFilter));
  }, [testimonials, activeFilter]);

  const videoTestimonials = useMemo(
    () => testimonials.filter((t) => Boolean(t.video?.url || t.videoUrl)),
    [testimonials]
  );

  const projectLinkedTestimonials = useMemo(
    () => filteredTestimonials.filter((t) => Boolean(t.relatedProject?.slug)).slice(0, 4),
    [filteredTestimonials]
  );

  const filterCounts = useMemo(() => {
    const counts = {};
    for (const opt of TESTIMONIAL_FILTER_OPTIONS) {
      counts[opt] = testimonials.filter((item) => matchesTestimonialFilter(item, opt)).length;
    }
    return counts;
  }, [testimonials]);

  const activeShowcaseItem =
    projectLinkedTestimonials[activeShowcaseIdx] || projectLinkedTestimonials[0] || null;

  return (
    <>
      <SEOHead
        title="Client Perspectives"
        description="Discover client perspectives, architectural stories, and verified reviews across residential, commercial, interior, and landscape projects."
      />

      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[62vh] items-end overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.clientPerspectivesHeroVideo}
            poster={ARCHITECTURAL_MEDIA.aboutAtelier}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="Client perspectives architectural showcase video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.aboutAtelier}
            alt="Warm architectural residence interior bathed in daylight"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.heroImage)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/60 to-charcoal/35"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-sand-beige">
            <Link to="/" className="uppercase tracking-editorial hover:text-ivory-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="uppercase tracking-editorial text-ivory-white">Client Perspectives</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              CLIENT PERSPECTIVES
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-5xl lg:text-6xl">
              Experiences That Speak for Themselves.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
              Every space tells a story. Discover the experiences, trust, and satisfaction of clients
              who brought their architectural visions to life with us.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#share-experience"
                className="rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                Share Your Experience
              </a>
              <a
                href="#perspectives-content"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-sand-beige transition hover:text-ivory-white"
              >
                <span>Explore Stories</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. TESTIMONIALS SHOWCASE */}
      <section id="perspectives-content" className="bg-ivory-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:px-8">
          {usingDemoData && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-sand-beige bg-pure-white px-5 py-3.5 text-xs text-dark-brown">
              <span className="inline-flex items-center gap-2 font-medium uppercase tracking-editorial">
                <Info className="h-4 w-4 text-warm-brown" />
                DEMO CONTENT – SAMPLE REVIEWS
              </span>
              <span className="text-charcoal/70">
                Illustrative sample testimonials for development preview. Approved reviews from MongoDB
                replace demo items automatically.
              </span>
            </div>
          )}

          {loading ? (
            <SkeletonLoader count={3} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadInitialData} />
          ) : testimonials.length === 0 ? (
            <EmptyState
              title="Verified Client Perspectives"
              description="Our studio publishes only verified and approved client feedback. Share your experience below."
              action={
                <a
                  href="#share-experience"
                  className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-6 py-3 text-xs uppercase tracking-editorial text-ivory-white hover:bg-warm-brown"
                >
                  Write a Review
                </a>
              }
            />
          ) : (
            <>
              {/* Featured Client Testimonial */}
              {featuredTestimonial && (
                <div>
                  <SectionHeading
                    eyebrow="Featured Story"
                    title="In Our Clients' Words"
                    className="mb-8"
                  />
                  <FeaturedTestimonial
                    testimonial={featuredTestimonial}
                    projectMetaMap={projectMetaMap}
                  />
                </div>
              )}

              {/* Interactive Testimonial Carousel */}
              {testimonials.length > 1 && (
                <div>
                  <SectionHeading
                    eyebrow="Voices Across Projects"
                    title="Reflections on Process & Craft"
                    className="mb-8"
                  />
                  <TestimonialCarousel
                    testimonials={testimonials}
                    projectImageMap={projectImageMap}
                  />
                </div>
              )}

              {/* Category Filter Bar & Asymmetric Testimonials Grid */}
              <div>
                <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <SectionHeading
                    eyebrow="Client Directory"
                    title="Client Perspectives Across Disciplines"
                    subtitle="Filter experiences across residential, commercial, interior, exterior, and landscape design."
                  />
                </div>

                <div
                  className="mb-10 flex items-center gap-2 overflow-x-auto border-y border-sand-beige/70 py-4"
                  role="tablist"
                  aria-label="Testimonial categories"
                >
                  {TESTIMONIAL_FILTER_OPTIONS.map((opt) => {
                    const isActive = activeFilter === opt;
                    const countForFilter = filterCounts[opt] ?? 0;
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setActiveFilter(opt);
                          setActiveShowcaseIdx(0);
                        }}
                        className={`relative inline-flex shrink-0 items-center gap-2 rounded-sm px-4 py-2.5 text-xs uppercase tracking-refined transition-colors ${
                          isActive
                            ? 'text-ivory-white'
                            : 'border border-sand-beige/80 bg-pure-white text-charcoal hover:border-warm-brown hover:text-dark-brown'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="testimonial-filter-pill"
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-sm bg-dark-brown"
                          />
                        )}
                        <span className="relative z-10">{opt}</span>
                        <span
                          className={`relative z-10 text-[10px] ${
                            isActive ? 'text-sand-beige' : 'text-warm-brown'
                          }`}
                        >
                          ({countForFilter})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {filteredTestimonials.length === 0 ? (
                  <EmptyState
                    title="No testimonials in this category"
                    description="Try selecting another discipline or view all perspectives."
                    action={
                      <SecondaryButton onClick={() => setActiveFilter('All Reviews')}>
                        Show All Reviews
                      </SecondaryButton>
                    }
                  />
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFilter}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="grid grid-cols-1 gap-8 md:grid-cols-12"
                    >
                      {filteredTestimonials.map((item, idx) => {
                        const { colSpan, aspect } = getTestimonialGridConfig(
                          idx,
                          filteredTestimonials.length
                        );
                        return (
                          <div key={item._id} className={colSpan}>
                            <TestimonialCard
                              testimonial={item}
                              projectImageMap={projectImageMap}
                              aspectClass={aspect}
                            />
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                )}

                {!usingDemoData && pagination?.hasNextPage && (
                  <div className="mt-12 text-center">
                    <SecondaryButton onClick={handleLoadMore} loading={loadingMore}>
                      Load More Experiences
                    </SecondaryButton>
                  </div>
                )}
              </div>

              {/* Project Experience Showcase */}
              {projectLinkedTestimonials.length > 0 && activeShowcaseItem && (
                <div className="border-t border-sand-beige/60 pt-16">
                  <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                    <SectionHeading
                      eyebrow="Portfolio Connections"
                      title="Spaces Behind the Perspectives"
                      subtitle="Select a commission to explore its architectural narrative alongside the client perspective."
                      className="mb-0"
                    />
                    <Link
                      to="/portfolio"
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-warm-brown transition hover:text-dark-brown"
                    >
                      Explore Full Portfolio
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 overflow-hidden border border-sand-beige bg-pure-white shadow-sm lg:grid-cols-12">
                    {/* Left Commission Selector List */}
                    <div
                      role="tablist"
                      aria-label="Portfolio paired testimonials"
                      className="divide-y divide-sand-beige/65 border-b border-sand-beige/75 bg-ivory-white/55 lg:col-span-5 lg:border-b-0 lg:border-r"
                    >
                      {projectLinkedTestimonials.map((item, idx) => {
                        const proj = item.relatedProject;
                        const isSelected = activeShowcaseItem._id === item._id;
                        return (
                          <button
                            key={`proj-link-${item._id}`}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => setActiveShowcaseIdx(idx)}
                            className={`group flex w-full items-start justify-between gap-4 border-l-[3px] p-6 text-left transition-colors sm:p-7 ${
                              isSelected
                                ? 'border-l-warm-brown bg-pure-white'
                                : 'border-l-transparent hover:bg-pure-white/75'
                            }`}
                          >
                            <div className="flex items-start gap-4">
                              <span
                                className={`font-serif text-xl transition-colors ${
                                  isSelected ? 'text-warm-brown' : 'text-sand-beige group-hover:text-warm-brown'
                                }`}
                              >
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                                    {item.projectCategory || proj.category || 'Commission'}
                                  </span>
                                  {item.isDemo && (
                                    <span className="border border-sand-beige bg-ivory-white px-2 py-0.5 text-[9px] uppercase tracking-[0.15em] text-dark-brown">
                                      Sample
                                    </span>
                                  )}
                                </div>
                                <h3 className="mt-1 font-serif text-xl leading-snug text-dark-brown sm:text-2xl">
                                  {item.projectTitle || proj.title}
                                </h3>
                                <p className="mt-1.5 text-xs text-charcoal/70">
                                  {item.clientName}
                                  {item.location ? ` • ${item.location}` : ''}
                                </p>
                              </div>
                            </div>

                            <ArrowUpRight
                              className={`mt-1 h-4 w-4 shrink-0 transition-transform ${
                                isSelected
                                  ? 'text-dark-brown'
                                  : 'text-sand-beige group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-warm-brown'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Active Project & Perspective Stage */}
                    <div className="flex flex-col justify-between bg-charcoal text-ivory-white lg:col-span-7">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`showcase-${activeShowcaseItem._id}`}
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="flex h-full flex-col justify-between"
                        >
                          <div className="relative h-64 overflow-hidden bg-dark-brown sm:h-80">
                            <img
                              src={
                                activeShowcaseItem.projectImageUrl ||
                                projectImageMap[activeShowcaseItem.relatedProject?.slug] ||
                                ARCHITECTURAL_MEDIA.fallbackProject
                              }
                              alt={
                                activeShowcaseItem.projectTitle ||
                                activeShowcaseItem.relatedProject?.title ||
                                'Architectural project'
                              }
                              loading="lazy"
                              onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                              className="h-full w-full object-cover"
                            />
                            <div
                              className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/25 to-transparent"
                              aria-hidden="true"
                            />
                            <div className="absolute inset-x-6 bottom-5 flex flex-wrap items-end justify-between gap-3">
                              <div>
                                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                                  {activeShowcaseItem.projectCategory ||
                                    activeShowcaseItem.relatedProject?.category ||
                                    'Commission'}
                                </p>
                                <p className="mt-0.5 font-serif text-2xl text-ivory-white sm:text-3xl">
                                  {activeShowcaseItem.projectTitle ||
                                    activeShowcaseItem.relatedProject?.title}
                                </p>
                              </div>
                              {activeShowcaseItem.isDemo && (
                                <span className="border border-sand-beige/40 bg-charcoal/75 px-2.5 py-1 text-[9px] uppercase tracking-[0.2em] text-sand-beige">
                                  Sample Review
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-7 sm:p-9">
                            <blockquote className="border-l-2 border-warm-brown pl-5 font-serif text-lg italic leading-relaxed text-ivory-white/95 sm:text-xl">
                              &ldquo;{activeShowcaseItem.content}&rdquo;
                            </blockquote>

                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-sand-beige/20 pt-5">
                              <div>
                                <p className="font-serif text-lg text-ivory-white">
                                  {activeShowcaseItem.clientName}
                                </p>
                                {activeShowcaseItem.location && (
                                  <p className="text-xs text-sand-beige/80">
                                    {activeShowcaseItem.location}
                                  </p>
                                )}
                              </div>

                              <Link
                                to={`/projects/${activeShowcaseItem.relatedProject.slug}`}
                                className="inline-flex items-center gap-2 bg-warm-brown px-6 py-3 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-ivory-white hover:text-dark-brown"
                              >
                                View Project
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              )}

              {/* Video Testimonials (only rendered when real uploaded video URLs exist) */}
              {videoTestimonials.length > 0 && (
                <div className="border-t border-sand-beige/60 pt-16">
                  <SectionHeading
                    eyebrow="Video Stories"
                    title="Stories Beyond the Spaces."
                    className="mb-10"
                  />
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {videoTestimonials.map((item) => {
                      const videoSrc = item.video?.url || item.videoUrl;
                      const thumb =
                        item.clientImage?.url ||
                        (item.relatedProject?.slug && projectImageMap[item.relatedProject.slug]) ||
                        ARCHITECTURAL_MEDIA.fallbackProject;
                      return (
                        <button
                          key={`vid-${item._id}`}
                          type="button"
                          onClick={() => setActiveVideoModal({ ...item, videoSrc, thumb })}
                          className="group overflow-hidden border border-sand-beige bg-pure-white text-left transition hover:border-warm-brown"
                        >
                          <div className="relative aspect-video overflow-hidden bg-charcoal">
                            <img
                              src={thumb}
                              alt={item.clientName}
                              loading="lazy"
                              onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                              className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                            />
                            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivory-white/95 text-dark-brown shadow">
                              <Play className="ml-0.5 h-5 w-5" />
                            </span>
                          </div>
                          <div className="p-5">
                            <p className="font-serif text-xl text-dark-brown">{item.clientName}</p>
                            {item.clientDesignation && (
                              <p className="text-xs text-warm-brown">{item.clientDesignation}</p>
                            )}
                            <p className="mt-2 line-clamp-2 text-sm text-charcoal/75">
                              {item.content}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 3. SHARE YOUR EXPERIENCE FORM */}
      <section
        id="share-experience"
        className="border-t border-sand-beige/70 bg-pure-white py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Editorial Intro & Verification Protocol */}
            <div className="lg:col-span-5">
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
                Feedback
              </p>
              <h2 className="font-serif text-3xl leading-[1.08] text-dark-brown sm:text-4xl lg:text-5xl">
                Your Experience Matters.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                We would love to hear about your journey working with our architecture and interior
                design studio&mdash;from initial concept to execution.
              </p>

              <div className="mt-8 border border-sand-beige bg-ivory-white/70 p-6 sm:p-7">
                <p className="border-b border-sand-beige/70 pb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown">
                  How Reviews Are Published
                </p>

                <div className="mt-5 space-y-5">
                  {[
                    {
                      num: '01',
                      title: 'Share Project Context',
                      desc: 'Include your project typology, location, or collaboration highlights so visitors understand your space.',
                    },
                    {
                      num: '02',
                      title: 'Studio Verification Queue',
                      desc: 'Every submission enters a pending review state until confirmed by our architectural team.',
                    },
                    {
                      num: '03',
                      title: 'Authentic Archive',
                      desc: 'Approved reflections appear publicly alongside linked commissions.',
                    },
                  ].map((step) => (
                    <div key={step.num} className="flex items-start gap-4">
                      <span className="font-serif text-xl leading-none text-warm-brown">
                        {step.num}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-dark-brown">{step.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-charcoal/70">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand-beige/70 pt-5">
                  <span className="text-xs text-charcoal/70">Planning a new space?</span>
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-dark-brown transition hover:text-warm-brown"
                  >
                    Book Consultation
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Review Submission Panel */}
            <div className="lg:col-span-7">
              <ShareExperienceForm />
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      <Modal
        isOpen={Boolean(activeVideoModal)}
        onClose={() => setActiveVideoModal(null)}
        title={activeVideoModal ? `${activeVideoModal.clientName} — Client Story` : 'Client Video'}
        maxWidth="max-w-4xl"
      >
        {activeVideoModal && (
          <VideoPlayer
            src={activeVideoModal.videoSrc}
            poster={activeVideoModal.thumb}
            title={activeVideoModal.clientName}
            className="aspect-video"
          />
        )}
      </Modal>
    </>
  );
};
