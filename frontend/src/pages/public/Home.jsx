import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, Layers, ShieldCheck, Sparkles } from 'lucide-react';

import { projectsApi } from '../../api/projects.api';
import { servicesApi } from '../../api/services.api';
import { testimonialsApi } from '../../api/testimonials.api';
import { blogsApi } from '../../api/blogs.api';
import { useSettings } from '../../context/SettingsContext';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { ServiceCard } from '../../components/services/ServiceCard';
import { TestimonialCard } from '../../components/common/TestimonialCard';
import { FeaturedTestimonial } from '../../components/testimonials/FeaturedTestimonial';
import { JournalArticleCard } from '../../components/journal/JournalArticleCard';
import { SkeletonLoader, EmptyState, ErrorState } from '../../components/common/FeedbackStates';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { DEMO_PROJECTS, ENABLE_DEMO_FALLBACK } from '../../data/demoProjects';
import { DEMO_SERVICES, ENABLE_DEMO_SERVICES } from '../../data/demoServices';
import { DEMO_TESTIMONIALS, ENABLE_DEMO_TESTIMONIALS } from '../../data/demoTestimonials';
import { DEMO_ARTICLES, ENABLE_DEMO_ARTICLES } from '../../data/demoArticles';

const PILLARS = [
  {
    icon: Compass,
    title: 'Context-Driven Architecture',
    description:
      'Every structure begins with climate, natural light orientation, topography, and the way occupants live and work.',
  },
  {
    icon: Layers,
    title: 'Integrated 2D & 3D Precision',
    description:
      'From foundational 2D floor plans to photorealistic 3D elevations, technical rigor guides every creative decision.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Execution',
    description:
      'Structured milestones, clear documentation, and dedicated architectural consultation from concept to handover.',
  },
  {
    icon: Sparkles,
    title: 'Timeless Materiality',
    description:
      'Honest natural stone, warm timber, architectural concrete, and bespoke interior detailing crafted to age gracefully.',
  },
];

export const Home = () => {
  const { settings } = useSettings();
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [projects, setProjects] = useState([]);
  const [usingDemoProjects, setUsingDemoProjects] = useState(false);
  const [services, setServices] = useState([]);
  const [usingDemoServices, setUsingDemoServices] = useState(false);
  const [testimonials, setTestimonials] = useState([]);
  const [usingDemoTestimonials, setUsingDemoTestimonials] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [usingDemoBlogs, setUsingDemoBlogs] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [projectsError, setProjectsError] = useState('');
  const [servicesError, setServicesError] = useState('');
  const [testimonialsError, setTestimonialsError] = useState('');
  const [blogsError, setBlogsError] = useState('');

  useEffect(() => {
    let mounted = true;

    projectsApi
      .getFeatured({ limit: 4 })
      .then(async (res) => {
        if (!mounted) return;
        const featured = res.data || [];
        if (featured.length > 0) {
          setProjects(featured);
          setUsingDemoProjects(false);
        } else {
          const allRes = await projectsApi.getAll({ limit: 4 });
          if (!mounted) return;
          const published = allRes.data || [];
          if (published.length > 0) {
            setProjects(published);
            setUsingDemoProjects(false);
          } else if (ENABLE_DEMO_FALLBACK) {
            setProjects(DEMO_PROJECTS.filter((p) => p.isFeatured).slice(0, 4));
            setUsingDemoProjects(true);
          }
        }
      })
      .catch(() => {
        if (!mounted) return;
        setProjects([]);
        setUsingDemoProjects(false);
        setProjectsError('Unable to reach architectural portfolio service.');
      })
      .finally(() => {
        if (mounted) setLoadingProjects(false);
      });

    servicesApi
      .getAll({ limit: 4 })
      .then((res) => {
        if (!mounted) return;
        const active = res.data || [];
        if (active.length > 0) {
          setServices(active);
          setUsingDemoServices(false);
        } else if (ENABLE_DEMO_SERVICES) {
          setServices(DEMO_SERVICES.slice(0, 4));
          setUsingDemoServices(true);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setServices([]);
        setUsingDemoServices(false);
        setServicesError('Unable to reach services directory.');
      })
      .finally(() => {
        if (mounted) setLoadingServices(false);
      });

    testimonialsApi
      .getAll({ limit: 4 })
      .then((res) => {
        if (!mounted) return;
        const approved = res.data || [];
        if (approved.length > 0) {
          setTestimonials(approved);
          setUsingDemoTestimonials(false);
        } else if (ENABLE_DEMO_TESTIMONIALS) {
          setTestimonials(DEMO_TESTIMONIALS.slice(0, 4));
          setUsingDemoTestimonials(true);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setTestimonials([]);
        setUsingDemoTestimonials(false);
        setTestimonialsError('Unable to load client perspectives.');
      })
      .finally(() => {
        if (mounted) setLoadingTestimonials(false);
      });

    blogsApi
      .getAll({ limit: 3 })
      .then((res) => {
        if (!mounted) return;
        const published = res.data || [];
        if (published.length > 0) {
          setBlogs(published);
          setUsingDemoBlogs(false);
        } else if (ENABLE_DEMO_ARTICLES) {
          setBlogs(DEMO_ARTICLES.slice(0, 3));
          setUsingDemoBlogs(true);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setBlogs([]);
        setUsingDemoBlogs(false);
        setBlogsError('Unable to load journal articles.');
      })
      .finally(() => {
        if (mounted) setLoadingBlogs(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <SEOHead title="Home" />

      {/* A. HERO SECTION */}
      <section className="relative flex min-h-screen items-center overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.heroVideo}
            poster={ARCHITECTURAL_MEDIA.heroImage}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="Architectural showcase background video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.heroImage}
            alt="Contemporary luxury residence exterior architecture"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.heroVideoPoster)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/45 to-charcoal/80"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-4 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              {settings?.companyName || 'Architecture & Interior Design'}
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-6xl lg:text-7xl">
              Designing Spaces, Defining Lifestyles.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory-white/85 sm:text-lg">
              {settings?.companyDescription ||
                'Architectural planning, refined interiors, 3D elevation design, and bespoke spatial environments crafted with enduring precision.'}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition-colors duration-300 hover:bg-warm-brown"
              >
                Explore Projects
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-sm border border-ivory-white/70 bg-ivory-white/10 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white backdrop-blur-sm transition-colors duration-300 hover:bg-ivory-white hover:text-dark-brown"
              >
                Book Consultation
              </Link>
            </div>
          </motion.div>
        </div>

        <a
          href="#featured-projects"
          aria-label="Scroll to featured projects"
          className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-editorial text-sand-beige/90 transition hover:text-ivory-white"
        >
          <span>Scroll</span>
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </a>
      </section>

      {/* B. FEATURED PROJECTS */}
      <section id="featured-projects" className="bg-ivory-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionHeading
                eyebrow="SELECTED WORKS"
                title="Featured Architectural Portfolio"
                subtitle="Explore our approach to contemporary residential architecture, commercial environments, and bespoke interiors."
              />
              {usingDemoProjects && (
                <p className="mt-3 inline-block border border-sand-beige bg-pure-white px-3 py-1 text-[11px] uppercase tracking-refined text-warm-brown">
                  Illustrative Concept Projects
                </p>
              )}
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 self-start rounded-sm border border-dark-brown/45 bg-pure-white px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white"
            >
              View All Projects
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingProjects ? (
            <SkeletonLoader count={4} />
          ) : projectsError ? (
            <ErrorState message={projectsError} />
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              {projects.map((project, idx) => {
                const isWide = idx === 0 || idx === 3;
                return (
                  <div
                    key={project._id}
                    className={isWide ? 'md:col-span-7' : 'md:col-span-5'}
                  >
                    <ProjectCard
                      project={project}
                      aspectClass={isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'}
                      className="h-full"
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="Selected Works"
              description="Featured architectural projects published in the studio dashboard will appear here."
              action={
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-6 py-3 text-xs uppercase tracking-editorial text-ivory-white hover:bg-warm-brown"
                >
                  Explore Portfolio
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* C. OUR SERVICES */}
      <section className="bg-pure-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionHeading
                eyebrow="OUR EXPERTISE"
                title="Comprehensive Design Services"
                subtitle="From initial feasibility and 2D floor planning to 3D visualization, landscape architecture, and turnkey remodeling."
              />
              {usingDemoServices && (
                <p className="mt-3 inline-block border border-sand-beige bg-ivory-white px-3 py-1 text-[11px] uppercase tracking-refined text-warm-brown">
                  Illustrative Studio Disciplines
                </p>
              )}
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 self-start rounded-sm border border-dark-brown/45 bg-ivory-white/40 px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white"
            >
              View All Services
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingServices ? (
            <SkeletonLoader count={4} />
          ) : servicesError ? (
            <ErrorState message={servicesError} />
          ) : services.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
              {services.slice(0, 4).map((service, idx) => {
                const isWide = idx === 0 || idx === 3;
                return (
                  <div
                    key={service._id}
                    className={isWide ? 'lg:col-span-7' : 'lg:col-span-5'}
                  >
                    <ServiceCard
                      service={service}
                      index={idx}
                      aspectClass={isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'}
                      className="h-full"
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="Services Directory"
              description="Active architectural and interior design services configured in the studio dashboard will appear here."
              action={
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-sm border border-dark-brown px-6 py-3 text-xs uppercase tracking-editorial text-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                >
                  View All Services
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* D. COMPANY INTRODUCTION */}
      <section className="bg-ivory-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            <div className="relative pb-8 sm:pr-8 lg:col-span-6">
              <div className="overflow-hidden border border-sand-beige bg-pure-white p-3">
                <img
                  src={ARCHITECTURAL_MEDIA.aboutStudio}
                  alt="Architectural studio spatial composition"
                  loading="lazy"
                  onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="mt-4 overflow-hidden border border-sand-beige bg-pure-white p-2 shadow-card sm:absolute sm:bottom-0 sm:right-0 sm:mt-0 sm:w-52">
                <img
                  src={ARCHITECTURAL_MEDIA.aboutAtelier}
                  alt="Architectural planning and studio detailing"
                  loading="lazy"
                  onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackService)}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6 lg:pl-6">
              <SectionHeading
                eyebrow="The Practice"
                title="Architecture Rooted in Proportion, Light & Craft"
              />
              <p className="text-base leading-relaxed text-charcoal/80">
                {settings?.companyDescription ||
                  'Our studio approaches each commission as a dialogue between site, climate, and human ritual. By uniting architectural planning, interior environments, and landscape design under one practice, we deliver cohesive spaces with clarity and restraint.'}
              </p>
              <p className="text-sm leading-relaxed text-charcoal/70">
                Whether shaping a private residence, reimagining an existing structure through renovation,
                or articulating a commercial facade through 3D elevation modeling, our process balances
                conceptual clarity with buildable technical detail.
              </p>
              <div className="grid grid-cols-1 gap-3 border-y border-sand-beige/60 py-5 sm:grid-cols-2">
                <div className="border-l-2 border-warm-brown pl-3">
                  <p className="text-xs uppercase tracking-editorial text-warm-brown">
                    01 &bull; Spatial Clarity
                  </p>
                  <p className="mt-1 text-sm text-dark-brown">
                    Daylight-oriented 2D &amp; 3D planning
                  </p>
                </div>
                <div className="border-l-2 border-warm-brown pl-3">
                  <p className="text-xs uppercase tracking-editorial text-warm-brown">
                    02 &bull; Material Restraint
                  </p>
                  <p className="mt-1 text-sm text-dark-brown">
                    Natural stone, timber &amp; bespoke craft
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition-colors hover:bg-warm-brown"
                >
                  Learn More About Us
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-sm border border-dark-brown/40 px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition-colors hover:bg-warm-brown hover:text-pure-white"
                >
                  Explore Disciplines
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. WHY CHOOSE US */}
      <section className="bg-pure-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Studio Ethos"
            title="Why Clients Partner With Us"
            align="center"
            className="mb-14"
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="border border-sand-beige/65 bg-ivory-white/50 p-7 transition-colors hover:border-warm-brown"
                >
                  <div className="mb-5 flex h-11 w-11 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-xl text-dark-brown">{pillar.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. CLIENT TESTIMONIALS */}
      <section className="bg-ivory-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionHeading
                eyebrow="CLIENT PERSPECTIVES"
                title="Trusted by Those Who Dream Differently."
                subtitle="Reflections from clients and illustrative project experiences across residential, commercial, and interior commissions."
              />
              {usingDemoTestimonials && (
                <p className="mt-3 inline-block border border-sand-beige bg-pure-white px-3 py-1 text-[11px] uppercase tracking-refined text-warm-brown">
                  DEMO CONTENT – SAMPLE REVIEWS
                </p>
              )}
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-2 self-start rounded-sm border border-dark-brown/45 bg-pure-white px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white"
            >
              View All Experiences
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingTestimonials ? (
            <SkeletonLoader count={3} />
          ) : testimonialsError ? (
            <ErrorState message={testimonialsError} />
          ) : testimonials.length > 0 ? (
            <div className="space-y-10">
              <FeaturedTestimonial
                testimonial={testimonials.find((t) => t.isFeatured) || testimonials[0]}
                projectMetaMap={Object.fromEntries(
                  projects.filter((p) => p?.slug).map((p) => [p.slug, p])
                )}
              />

              {testimonials.filter(
                (t) => t._id !== (testimonials.find((f) => f.isFeatured) || testimonials[0])._id
              ).length > 0 && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {testimonials
                    .filter(
                      (t) =>
                        t._id !== (testimonials.find((f) => f.isFeatured) || testimonials[0])._id
                    )
                    .slice(0, 3)
                    .map((item) => (
                      <TestimonialCard
                        key={item._id}
                        testimonial={item}
                        projectImageMap={Object.fromEntries(
                          projects
                            .filter((p) => p?.slug && p.coverImage?.url)
                            .map((p) => [p.slug, p.coverImage.url])
                        )}
                      />
                    ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              title="Verified Client Perspectives"
              description="Approved client testimonials from completed commissions will be featured here. Have you worked with our studio?"
              action={
                <Link
                  to="/testimonials#share-experience"
                  className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-6 py-3 text-xs uppercase tracking-editorial text-ivory-white hover:bg-warm-brown"
                >
                  Share Your Experience
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* F2. JOURNAL PREVIEW */}
      <section className="bg-pure-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionHeading
                eyebrow="THE JOURNAL"
                title="Architectural Thinking & Essays"
                subtitle="Perspectives on spatial proportion, passive daylighting, interiors, and contemporary material craft."
              />
              {usingDemoBlogs && (
                <p className="mt-3 inline-block border border-sand-beige bg-ivory-white px-3 py-1 text-[11px] uppercase tracking-refined text-warm-brown">
                  Illustrative Editorial Essays
                </p>
              )}
            </div>
            <Link
              to="/journal"
              className="inline-flex items-center gap-2 self-start rounded-sm border border-dark-brown/45 bg-ivory-white/40 px-5 py-2.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white"
            >
              Read The Journal
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingBlogs ? (
            <SkeletonLoader count={3} />
          ) : blogsError ? (
            <ErrorState message={blogsError} />
          ) : blogs.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {blogs.slice(0, 3).map((article, idx) => (
                <JournalArticleCard
                  key={article._id || article.slug}
                  article={article}
                  basePath="/journal"
                  aspectClass="aspect-[4/3]"
                  index={idx}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Architectural Journal"
              description="Published architectural essays and planning guides from our studio will appear here."
              action={
                <Link
                  to="/journal"
                  className="inline-flex items-center gap-2 rounded-sm border border-dark-brown px-6 py-3 text-xs uppercase tracking-editorial text-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                >
                  Explore Journal
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* G. CONTACT CTA */}
      <section className="bg-dark-brown py-20 text-ivory-white lg:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
            Start a Conversation
          </p>
          <h2 className="font-serif text-4xl font-medium leading-tight text-ivory-white sm:text-5xl">
            Let&apos;s Create Something Extraordinary.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-sand-beige/90 sm:text-base">
            Schedule an online or in-studio architectural consultation, or send us your site brief to
            explore how we can bring your space to life.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/booking"
              className="rounded-sm bg-ivory-white px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-sand-beige"
            >
              Book Consultation
            </Link>
            <Link
              to="/contact"
              className="rounded-sm border border-sand-beige/70 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:border-warm-brown hover:bg-warm-brown"
            >
              Contact Our Studio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
