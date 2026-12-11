import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  User,
  Calendar,
  Copy,
  Check,
  Share2,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';
import { blogsApi } from '../../api/blogs.api';
import { SEOHead } from '../../components/common/SEOHead';
import { LoadingSpinner, ErrorState } from '../../components/common/FeedbackStates';
import { VideoPlayer } from '../../components/common/MediaGallery';
import { JournalArticleCard } from '../../components/journal/JournalArticleCard';
import {
  parseArticleContent,
  JournalArticleRenderer,
} from '../../components/journal/JournalArticleRenderer';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';
import {
  DEMO_ARTICLES,
  ENABLE_DEMO_ARTICLES,
  getDemoArticleBySlug,
} from '../../data/demoArticles';

export const BlogDetails = () => {
  const { slug } = useParams();
  const prefersReducedMotion = useReducedMotion();

  const [blog, setBlog] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const loadBlog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await blogsApi.getBySlug(slug);
      const article = res.data;
      setBlog(article);

      // Load related published articles by category or latest
      const relatedRes = await blogsApi
        .getAll({ category: article.category, limit: 6 })
        .catch(() => ({ data: [] }));
      const matches = (relatedRes.data || []).filter((a) => a.slug !== article.slug);
      if (matches.length >= 3) {
        setRelatedArticles(matches.slice(0, 3));
      } else {
        const fallbackRes = await blogsApi.getAll({ limit: 6 }).catch(() => ({ data: [] }));
        const extra = (fallbackRes.data || []).filter(
          (a) => a.slug !== article.slug && !matches.some((m) => m.slug === a.slug)
        );
        setRelatedArticles([...matches, ...extra].slice(0, 3));
      }
    } catch (err) {
      if (ENABLE_DEMO_ARTICLES) {
        const demoMatch = getDemoArticleBySlug(slug);
        if (demoMatch) {
          setBlog(demoMatch);
          const sameCategory = DEMO_ARTICLES.filter(
            (a) => a.slug !== demoMatch.slug && a.category === demoMatch.category
          );
          const tagOverlap = DEMO_ARTICLES.filter(
            (a) =>
              a.slug !== demoMatch.slug &&
              a.category !== demoMatch.category &&
              (a.tags || []).some((t) => (demoMatch.tags || []).includes(t))
          );
          const others = DEMO_ARTICLES.filter(
            (a) =>
              a.slug !== demoMatch.slug &&
              !sameCategory.some((s) => s.slug === a.slug) &&
              !tagOverlap.some((s) => s.slug === a.slug)
          );
          setRelatedArticles([...sameCategory, ...tagOverlap, ...others].slice(0, 3));
          setError('');
          setLoading(false);
          return;
        }
      }
      setError(extractApiErrorMessage(err, 'Article not found.'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadBlog();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [loadBlog, prefersReducedMotion]);

  const parsed = useMemo(() => {
    if (!blog?.content) return { blocks: [], headings: [] };
    return parseArticleContent(blog.content, blog.inlineImages || []);
  }, [blog?.content, blog?.inlineImages]);

  // Reading progress indicator
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active TOC heading observer
  useEffect(() => {
    if (parsed.headings.length === 0) return;
    setActiveHeadingId(parsed.headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveHeadingId(visible[0].target.id);
        }
      },
      { rootMargin: '-100px 0px -65% 0px', threshold: 0.1 }
    );

    parsed.headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [parsed.headings]);

  if (loading) return <LoadingSpinner fullScreen label="Loading article..." />;
  if (error || !blog) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24">
        <ErrorState title="Article Not Found" message={error} onRetry={loadBlog} />
      </div>
    );
  }

  const coverUrl = blog.featuredImage?.url || ARCHITECTURAL_MEDIA.fallbackBlog;
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/journal/${blog.slug}`
      : `/journal/${blog.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      toast.success('Article link copied to clipboard.');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      toast.error('Unable to copy link automatically.');
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      setActiveHeadingId(id);
    }
  };

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: blog.shortDescription,
    image: coverUrl,
    author: {
      '@type': 'Person',
      name: blog.author?.name || 'Editorial Team',
    },
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
    mainEntityOfPage: shareUrl,
  };

  return (
    <>
      <SEOHead
        title={blog.seo?.metaTitle || blog.title}
        description={blog.seo?.metaDescription || blog.shortDescription}
        image={coverUrl}
        type="article"
        canonicalPath={`/journal/${blog.slug}`}
        keywords={blog.seo?.keywords?.length ? blog.seo.keywords : blog.tags || []}
        structuredData={articleJsonLd}
      />

      {/* Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-20 z-30 h-[3px] bg-sand-beige/40"
      >
        <div
          className="h-full bg-warm-brown transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <article className="bg-ivory-white pb-20 pt-10 lg:pb-24 lg:pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Breadcrumb & Demo Indicator */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-charcoal/70">
              <Link to="/" className="uppercase tracking-editorial hover:text-dark-brown">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to="/journal" className="uppercase tracking-editorial hover:text-dark-brown">
                Journal
              </Link>
              <span aria-hidden="true">/</span>
              <span className="truncate uppercase tracking-editorial text-dark-brown">
                {blog.category}
              </span>
            </nav>

            <Link
              to="/journal"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:text-warm-brown"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Journal
            </Link>
          </div>

          {blog.isDemo && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-sand-beige bg-pure-white px-5 py-3 text-xs text-dark-brown">
              <span className="inline-flex items-center gap-2 font-medium uppercase tracking-editorial">
                <Info className="h-4 w-4 text-warm-brown" aria-hidden="true" />
                SAMPLE ESSAY &ndash; ILLUSTRATIVE EDITORIAL CONTENT
              </span>
              <span className="text-charcoal/70">
                Development preview article. Not a published client project report.
              </span>
            </div>
          )}

          {/* A. Article Header */}
          <motion.header
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-4xl"
          >
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-warm-brown">
              {blog.category}
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.08] text-dark-brown sm:text-5xl lg:text-6xl">
              {blog.title}
            </h1>
            <p className="mt-5 font-serif text-xl italic leading-relaxed text-charcoal/80 sm:text-2xl">
              {blog.shortDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-sand-beige/75 py-4 text-xs text-charcoal/75">
              <span className="inline-flex items-center gap-2 font-medium text-dark-brown">
                <User className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                <span>{blog.author?.name || 'Editorial Team'}</span>
                {blog.author?.role && (
                  <span className="font-normal text-charcoal/60">&bull; {blog.author.role}</span>
                )}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                Published {formatDate(blog.publishedAt || blog.createdAt)}
              </span>

              {blog.updatedAt && blog.updatedAt !== blog.publishedAt && (
                <span className="text-charcoal/60">
                  Updated {formatDate(blog.updatedAt)}
                </span>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                {blog.readingTimeMinutes || 1} min read
              </span>
            </div>
          </motion.header>

          {/* B. Hero Image */}
          <figure className="mx-auto mt-10 max-w-5xl overflow-hidden border border-sand-beige bg-pure-white">
            <div
              className={`relative overflow-hidden bg-charcoal ${
                blog.featuredImage?.contain ? 'h-[360px] p-4 sm:h-[480px] sm:p-6 lg:h-[540px]' : ''
              }`}
            >
              {blog.featuredImage?.contain && (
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
                alt={blog.featuredImage?.alt || blog.title}
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackBlog)}
                className={
                  blog.featuredImage?.contain
                    ? 'relative z-10 h-full w-full object-contain drop-shadow-2xl'
                    : 'aspect-[16/9] w-full object-cover'
                }
              />
            </div>
            {blog.featuredImage?.caption && (
              <figcaption className="border-t border-sand-beige/55 px-5 py-3 text-xs italic text-charcoal/70">
                {blog.featuredImage.caption}
              </figcaption>
            )}
          </figure>

          {/* C & D. Editorial Body + Sticky Table of Contents & Share */}
          <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Sidebar: TOC & Social Share */}
            <aside className="lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-28">
                {parsed.headings.length > 0 && (
                  <nav
                    aria-label="Table of contents"
                    className="border border-sand-beige bg-pure-white p-6"
                  >
                    <p className="mb-4 border-b border-sand-beige/55 pb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown">
                      In This Article
                    </p>
                    <ul className="space-y-2.5">
                      {parsed.headings.map((heading, idx) => {
                        const isActive = activeHeadingId === heading.id;
                        return (
                          <li key={heading.id}>
                            <button
                              type="button"
                              onClick={() => scrollToSection(heading.id)}
                              className={`flex w-full items-start gap-2.5 text-left text-xs leading-relaxed transition-colors ${
                                heading.level === 3 ? 'pl-4' : ''
                              } ${
                                isActive
                                  ? 'font-medium text-dark-brown'
                                  : 'text-charcoal/70 hover:text-warm-brown'
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-1.5 w-1.5 shrink-0 ${
                                  isActive ? 'bg-warm-brown' : 'bg-sand-beige'
                                }`}
                                aria-hidden="true"
                              />
                              <span>
                                {heading.level === 2 ? `${String(idx + 1).padStart(2, '0')}. ` : ''}
                                {heading.text}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                )}

                {/* Social Sharing Panel */}
                <div className="border border-sand-beige bg-pure-white p-6">
                  <p className="mb-4 flex items-center gap-2 border-b border-sand-beige/55 pb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown">
                    <Share2 className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    Share Perspective
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center justify-center gap-1.5 border border-sand-beige bg-ivory-white/60 px-3 py-2.5 text-[11px] font-medium uppercase tracking-refined text-dark-brown transition hover:border-warm-brown"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-warm-brown" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-warm-brown" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${blog.title} — ${shareUrl}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center border border-sand-beige bg-ivory-white/60 px-3 py-2.5 text-[11px] font-medium uppercase tracking-refined text-dark-brown transition hover:border-warm-brown"
                    >
                      WhatsApp
                    </a>

                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                        shareUrl
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center border border-sand-beige bg-ivory-white/60 px-3 py-2.5 text-[11px] font-medium uppercase tracking-refined text-dark-brown transition hover:border-warm-brown"
                    >
                      LinkedIn
                    </a>

                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                        shareUrl
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center border border-sand-beige bg-ivory-white/60 px-3 py-2.5 text-[11px] font-medium uppercase tracking-refined text-dark-brown transition hover:border-warm-brown"
                    >
                      Facebook
                    </a>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Readable Article Column */}
            <div className="lg:col-span-8">
              <div className="border border-sand-beige/75 bg-pure-white p-7 sm:p-11 lg:p-12">
                <JournalArticleRenderer blocks={parsed.blocks} />

                {blog.video?.url && (
                  <div className="mt-10 border-t border-sand-beige/55 pt-8">
                    <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Architectural Film
                    </p>
                    <VideoPlayer
                      src={blog.video.url}
                      poster={coverUrl}
                      title={blog.title}
                      className="aspect-video"
                    />
                  </div>
                )}

                {blog.tags?.length > 0 && (
                  <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-sand-beige/55 pt-6">
                    <span className="mr-2 text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown">
                      Topics:
                    </span>
                    {blog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-sand-beige bg-ivory-white px-3 py-1 text-xs text-dark-brown"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* G. Related Articles */}
          {relatedArticles.length > 0 && (
            <section className="mt-20 border-t border-sand-beige/70 pt-16">
              <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-medium uppercase tracking-editorial text-warm-brown">
                    Continue Reading
                  </p>
                  <h2 className="mt-2 font-serif text-3xl text-dark-brown sm:text-4xl">
                    Related Perspectives
                  </h2>
                </div>
                <Link
                  to="/journal"
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-dark-brown hover:text-warm-brown"
                >
                  All Journal Essays
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {relatedArticles.map((item, idx) => (
                  <JournalArticleCard
                    key={item._id}
                    article={item}
                    basePath="/journal"
                    aspectClass="aspect-[4/3]"
                    index={idx}
                  />
                ))}
              </div>
            </section>
          )}

          {/* H. Final CTA */}
          <section className="mt-20 border border-sand-beige bg-dark-brown p-8 text-ivory-white sm:p-12 lg:p-14">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-sand-beige">
                  Studio Advisory
                </p>
                <h2 className="mt-2 font-serif text-3xl leading-tight text-ivory-white sm:text-4xl">
                  Have an Architectural Project in Mind?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-sand-beige/90 sm:text-base">
                  Translate these architectural ideas into your own residence, commercial workspace,
                  or interior renovation with our multidisciplinary design team.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/services"
                  className="border border-sand-beige/60 px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:border-ivory-white hover:bg-ivory-white hover:text-dark-brown"
                >
                  Explore Our Services
                </Link>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 bg-warm-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-ivory-white hover:text-dark-brown"
                >
                  Book a Consultation
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </article>
    </>
  );
};
