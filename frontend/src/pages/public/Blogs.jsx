import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowDown, Search, X, Info } from 'lucide-react';
import { blogsApi } from '../../api/blogs.api';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { SecondaryButton } from '../../components/common/Buttons';
import { SkeletonLoader, EmptyState, ErrorState } from '../../components/common/FeedbackStates';
import { FeaturedArticle } from '../../components/journal/FeaturedArticle';
import { JournalArticleCard } from '../../components/journal/JournalArticleCard';
import { NewsletterSection } from '../../components/journal/NewsletterSection';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage } from '../../utils/formatters';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import {
  DEMO_ARTICLES,
  ENABLE_DEMO_ARTICLES,
  JOURNAL_FILTER_TABS,
} from '../../data/demoArticles';

const INITIAL_ARTICLE_COUNT = 6;

const getJournalGridConfig = (index, total) => {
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

export const Blogs = () => {
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoError, setHeroVideoError] = useState(false);

  const [articles, setArticles] = useState([]);
  const [featuredArticle, setFeaturedArticle] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [hasBackendArticles, setHasBackendArticles] = useState(null);
  const [usingDemoData, setUsingDemoData] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [demoVisibleCount, setDemoVisibleCount] = useState(INITIAL_ARTICLE_COUNT);

  const debouncedSearch = useDebounce(search, 300);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let backendHasRecords = hasBackendArticles;
      if (backendHasRecords === null) {
        const probeRes = await blogsApi.getAll({ limit: 1 });
        backendHasRecords = (probeRes.pagination?.total ?? probeRes.data?.length ?? 0) > 0;
        setHasBackendArticles(backendHasRecords);
      }

      if (backendHasRecords) {
        const params = { page: 1, limit: INITIAL_ARTICLE_COUNT };
        if (activeCategory) params.category = activeCategory;
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

        const [listRes, leadRes] = await Promise.all([
          blogsApi.getAll(params),
          featuredArticle ? Promise.resolve(null) : blogsApi.getAll({ limit: 6 }),
        ]);

        setArticles(listRes.data || []);
        setPagination(listRes.pagination || null);
        setPage(1);

        if (leadRes?.data?.length) {
          const taggedFeatured = leadRes.data.find((b) =>
            (b.tags || []).some((t) => String(t).toLowerCase() === 'featured')
          );
          setFeaturedArticle(taggedFeatured || leadRes.data[0]);
        }
        setUsingDemoData(false);
      } else if (ENABLE_DEMO_ARTICLES) {
        setUsingDemoData(true);
        setFeaturedArticle(DEMO_ARTICLES.find((a) => a.isFeatured) || DEMO_ARTICLES[0]);
        setPagination(null);
      } else {
        setArticles([]);
        setFeaturedArticle(null);
        setPagination(null);
        setUsingDemoData(false);
      }
    } catch (err) {
      setUsingDemoData(false);
      setArticles([]);
      setFeaturedArticle(null);
      setError(extractApiErrorMessage(err, 'Unable to load journal articles.'));
    } finally {
      setLoading(false);
    }
  }, [activeCategory, debouncedSearch, hasBackendArticles, featuredArticle]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleLoadMoreBackend = async () => {
    if (usingDemoData || !pagination?.hasNextPage || loadingMore) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const params = { page: nextPage, limit: INITIAL_ARTICLE_COUNT };
      if (activeCategory) params.category = activeCategory;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await blogsApi.getAll(params);
      setArticles((prev) => [...prev, ...(res.data || [])]);
      setPagination(res.pagination || null);
      setPage(nextPage);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load additional articles.'));
    } finally {
      setLoadingMore(false);
    }
  };

  const filteredDemoArticles = useMemo(() => {
    if (!usingDemoData) return [];
    const term = debouncedSearch.trim().toLowerCase();
    return DEMO_ARTICLES.filter((item) => {
      if (activeCategory && item.category !== activeCategory) return false;
      if (term) {
        const haystack = [
          item.title,
          item.category,
          item.shortDescription,
          item.author?.name,
          ...(item.tags || []),
          ...(item.seo?.keywords || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [usingDemoData, activeCategory, debouncedSearch]);

  const displayedArticles = usingDemoData
    ? filteredDemoArticles.slice(0, demoVisibleCount)
    : articles;

  const canLoadMore = usingDemoData
    ? demoVisibleCount < filteredDemoArticles.length
    : Boolean(pagination?.hasNextPage);

  const resetFilters = () => {
    setActiveCategory('');
    setSearch('');
    setDemoVisibleCount(INITIAL_ARTICLE_COUNT);
  };

  return (
    <>
      <SEOHead
        title="The Journal | Architectural Essays & Insights"
        description="Explore architectural thinking, thoughtful interiors, emerging design trends, and creative perspectives that shape the spaces around us."
      />

      {/* 1. JOURNAL EDITORIAL HERO */}
      <section className="relative flex min-h-[64vh] items-end overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.journalHeroVideo}
            poster={ARCHITECTURAL_MEDIA.fallbackBlog}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="Architecture journal showcase video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.fallbackBlog}
            alt="Luxury architectural interior magazine editorial cover"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.aboutStudio)}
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
            <span className="uppercase tracking-editorial text-ivory-white">Journal</span>
          </nav>

          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              THE JOURNAL
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-5xl lg:text-6xl">
              Ideas, Inspiration &amp; Perspectives on Design.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
              Explore architectural thinking, thoughtful interiors, emerging design trends, and
              creative perspectives that shape the spaces around us.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#journal-catalogue"
                className="inline-flex items-center gap-2.5 rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                <span>Explore Articles</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                to="/booking"
                className="rounded-sm border border-ivory-white/65 bg-ivory-white/10 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white backdrop-blur-sm transition hover:bg-ivory-white hover:text-dark-brown"
              >
                Book Consultation
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED ARTICLE & JOURNAL DIRECTORY */}
      <section className="bg-ivory-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {usingDemoData && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-sand-beige bg-pure-white px-5 py-3.5 text-xs text-dark-brown">
              <span className="inline-flex items-center gap-2 font-medium uppercase tracking-editorial">
                <Info className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                DEMO CONTENT &ndash; SAMPLE EDITORIAL ESSAYS
              </span>
              <span className="text-charcoal/70">
                Illustrative studio articles for development preview. Articles published in Admin CMS
                replace sample essays automatically.
              </span>
            </div>
          )}

          {/* Editor's Selection */}
          {featuredArticle && (
            <div>
              <SectionHeading
                eyebrow="Featured Publication"
                title="Editor's Selection"
                subtitle="A closer perspective on proportion, daylight, and enduring architectural craftsmanship."
                className="mb-8"
              />
              <FeaturedArticle article={featuredArticle} basePath="/journal" />
            </div>
          )}

          {/* Explore the Journal */}
          <div id="journal-catalogue" className="border-t border-sand-beige/65 pt-16">
            <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <SectionHeading
                eyebrow="Editorial Archive"
                title="Explore the Journal"
                subtitle="Discover ideas and perspectives on architecture, interiors, and modern living."
              />

              {/* Debounced Search Input */}
              <div className="relative min-w-[270px] sm:w-80">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setDemoVisibleCount(INITIAL_ARTICLE_COUNT);
                  }}
                  placeholder="Search articles, topics, or tags..."
                  aria-label="Search journal articles"
                  className="w-full rounded-sm border border-sand-beige bg-pure-white py-2.5 pl-10 pr-9 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-dark-brown focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setDemoVisibleCount(INITIAL_ARTICLE_COUNT);
                    }}
                    aria-label="Clear article search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal/50 hover:text-dark-brown"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Navigation */}
            <div
              className="mb-10 flex items-center gap-2 overflow-x-auto border-y border-sand-beige/75 py-4"
              role="tablist"
              aria-label="Journal categories"
            >
              {JOURNAL_FILTER_TABS.map((tab) => {
                const isActive = activeCategory === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(tab.value);
                      setDemoVisibleCount(INITIAL_ARTICLE_COUNT);
                    }}
                    className={`relative shrink-0 rounded-sm px-4 py-2.5 text-xs uppercase tracking-refined transition-colors ${
                      isActive
                        ? 'text-ivory-white'
                        : 'border border-sand-beige/80 bg-pure-white text-charcoal hover:border-warm-brown hover:text-dark-brown'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="journal-category-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-sm bg-dark-brown"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Grid States */}
            {loading ? (
              <SkeletonLoader count={6} />
            ) : error ? (
              <ErrorState message={error} onRetry={fetchArticles} />
            ) : displayedArticles.length === 0 ? (
              <EmptyState
                title="No matching articles found"
                description="Try selecting another journal category or clearing your search keywords."
                action={<SecondaryButton onClick={resetFilters}>View All Articles</SecondaryButton>}
              />
            ) : (
              <>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeCategory}-${debouncedSearch}`}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="grid grid-cols-1 gap-8 md:grid-cols-12"
                  >
                    {displayedArticles.map((article, idx) => {
                      const { colSpan, aspect } = getJournalGridConfig(
                        idx,
                        displayedArticles.length
                      );
                      return (
                        <div key={article._id} className={colSpan}>
                          <JournalArticleCard
                            article={article}
                            basePath="/journal"
                            aspectClass={aspect}
                            index={idx}
                          />
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {canLoadMore && (
                  <div className="mt-12 text-center">
                    <SecondaryButton
                      onClick={() => {
                        if (usingDemoData) {
                          setDemoVisibleCount((prev) => prev + INITIAL_ARTICLE_COUNT);
                        } else {
                          handleLoadMoreBackend();
                        }
                      }}
                      loading={loadingMore}
                    >
                      Load More Articles
                    </SecondaryButton>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* 3. NEWSLETTER SUBSCRIPTION */}
      <NewsletterSection />
    </>
  );
};
