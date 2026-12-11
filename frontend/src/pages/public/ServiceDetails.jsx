import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  Compass,
  Layers,
  DraftingCompass,
  Info,
} from 'lucide-react';
import { servicesApi } from '../../api/services.api';
import { projectsApi } from '../../api/projects.api';
import { SEOHead } from '../../components/common/SEOHead';
import { LoadingSpinner, ErrorState } from '../../components/common/FeedbackStates';
import { ImageGallery, VideoPlayer } from '../../components/common/MediaGallery';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { extractApiErrorMessage, formatCurrency } from '../../utils/formatters';
import { ENABLE_DEMO_SERVICES, getDemoServiceBySlug } from '../../data/demoServices';
import { DEMO_PROJECTS, ENABLE_DEMO_FALLBACK } from '../../data/demoProjects';

const DEFAULT_PROCESS_STEPS = [
  {
    stepNumber: 1,
    title: 'Initial Discussion',
    description: 'Aligning on your goals, site context, functional priorities, and expected timeline.',
  },
  {
    stepNumber: 2,
    title: 'Understanding Your Requirements',
    description: 'Detailed spatial brief covering room program, aesthetic direction, and budget range.',
  },
  {
    stepNumber: 3,
    title: 'Concept & Planning',
    description: 'Translating your brief into spatial zoning, preliminary layouts, and material moodboards.',
  },
  {
    stepNumber: 4,
    title: 'Design Development',
    description: 'Refining proportions, technical drawings, lighting concepts, and material selections.',
  },
  {
    stepNumber: 5,
    title: 'Final Presentation',
    description: 'Delivering finalized plans, visuals, and structured documentation ready for execution.',
  },
];

const OFFERING_ICONS = [Compass, Layers, DraftingCompass, Sparkles, CheckCircle2];

export const ServiceDetails = () => {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [relatedProjects, setRelatedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadService = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await servicesApi.getBySlug(slug);
      const svcData = res.data;
      setService(svcData);

      const projRes = await projectsApi.getAll({ limit: 3 });
      const liveProjects = projRes.data || [];
      if (liveProjects.length > 0) {
        setRelatedProjects(liveProjects);
      } else if (ENABLE_DEMO_FALLBACK) {
        setRelatedProjects(DEMO_PROJECTS.slice(0, 3));
      }
    } catch (err) {
      if (ENABLE_DEMO_SERVICES) {
        const demoSvc = getDemoServiceBySlug(slug);
        if (demoSvc) {
          setService(demoSvc);
          try {
            const projRes = await projectsApi.getAll({
              category: demoSvc.relatedCategory,
              limit: 3,
            });
            const liveProjects = projRes.data || [];
            if (liveProjects.length > 0) {
              setRelatedProjects(liveProjects);
            } else if (ENABLE_DEMO_FALLBACK) {
              const matching = DEMO_PROJECTS.filter(
                (p) => p.category === demoSvc.relatedCategory
              );
              const others = DEMO_PROJECTS.filter(
                (p) => p.category !== demoSvc.relatedCategory
              );
              setRelatedProjects([...matching, ...others].slice(0, 3));
            }
          } catch {
            if (ENABLE_DEMO_FALLBACK) {
              setRelatedProjects(DEMO_PROJECTS.slice(0, 3));
            }
          }
          setError('');
          setLoading(false);
          return;
        }
      }
      setError(extractApiErrorMessage(err, 'Service could not be loaded.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadService();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) return <LoadingSpinner fullScreen label="Loading service details..." />;
  if (error || !service) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <ErrorState title="Service Not Found" message={error} onRetry={loadService} />
      </div>
    );
  }

  const heroImage =
    service.coverImage?.url ||
    service.galleryImages?.[0]?.url ||
    ARCHITECTURAL_MEDIA.fallbackService;

  const formattedPrice = formatCurrency(
    service.startingPrice?.amount,
    service.startingPrice?.currency
  );

  const processSteps =
    service.processSteps?.length > 0 ? service.processSteps : DEFAULT_PROCESS_STEPS;

  const bookingQueryParam = service.isDemo ? service.name : service._id;

  return (
    <>
      <SEOHead
        title={service.seoTitle || service.name}
        description={service.seoDescription || service.shortDescription}
        image={heroImage}
      />

      <article className="bg-ivory-white">
        {/* A. SERVICE HERO */}
        <div className="relative flex min-h-[58vh] items-end overflow-hidden bg-charcoal text-ivory-white">
          <img
            src={heroImage}
            alt={service.coverImage?.alt || service.name}
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackService)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-charcoal/30"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-20 sm:px-6 lg:px-8">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex flex-wrap items-center gap-2 text-xs text-sand-beige"
            >
              <Link to="/" className="uppercase tracking-editorial hover:text-ivory-white">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to="/services" className="uppercase tracking-editorial hover:text-ivory-white">
                Services
              </Link>
              <span aria-hidden="true">/</span>
              <span className="uppercase tracking-editorial text-ivory-white">{service.name}</span>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="max-w-3xl"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                {service.serviceNumber && (
                  <span className="rounded-sm bg-dark-brown px-3 py-1 font-serif text-xs tracking-wider text-ivory-white">
                    DISCIPLINE {service.serviceNumber}
                  </span>
                )}
                {service.isDemo && (
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige/60 bg-charcoal/80 px-3 py-1 text-[11px] uppercase tracking-editorial text-sand-beige">
                    <Info className="h-3 w-3 text-warm-brown" />
                    Sample Scope
                  </span>
                )}
              </div>

              <h1 className="font-serif text-4xl text-ivory-white sm:text-5xl lg:text-6xl">
                {service.name}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
                {service.shortDescription}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to={`/contact?service=${encodeURIComponent(service.name)}`}
                  className="rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                >
                  Enquire Now
                </Link>
                <Link
                  to={`/booking?service=${encodeURIComponent(bookingQueryParam)}`}
                  className="rounded-sm border border-ivory-white/70 bg-ivory-white/10 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white backdrop-blur-sm transition hover:bg-ivory-white hover:text-dark-brown"
                >
                  Book Consultation
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Link
            to="/services"
            className="mb-10 inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-dark-brown hover:text-warm-brown"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Services
          </Link>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-8">
              {/* B. SERVICE OVERVIEW */}
              <section>
                <p className="mb-2 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                  Service Overview
                </p>
                <h2 className="mb-5 font-serif text-3xl text-dark-brown sm:text-4xl">
                  Scope &amp; Architectural Approach
                </h2>
                <div className="whitespace-pre-line text-sm leading-relaxed text-charcoal/80 sm:text-base">
                  {service.detailedDescription}
                </div>

                {(service.serviceObjectives || service.designPhilosophy) && (
                  <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {service.serviceObjectives && (
                      <div className="border border-sand-beige bg-pure-white p-6">
                        <p className="text-[11px] uppercase tracking-editorial text-warm-brown">
                          Service Objectives
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                          {service.serviceObjectives}
                        </p>
                      </div>
                    )}
                    {service.designPhilosophy && (
                      <div className="border border-sand-beige bg-pure-white p-6">
                        <p className="text-[11px] uppercase tracking-editorial text-warm-brown">
                          Design Philosophy
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                          {service.designPhilosophy}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {service.benefits?.length > 0 && (
                  <div className="mt-8 border border-sand-beige bg-pure-white p-7">
                    <h3 className="mb-4 font-serif text-2xl text-dark-brown">Key Benefits</h3>
                    <ul className="space-y-3">
                      {service.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-3 text-sm text-charcoal/85">
                          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* C. WHAT WE OFFER */}
              {service.features?.length > 0 && (
                <section className="border-t border-sand-beige/60 pt-10">
                  <p className="mb-2 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                    Deliverables
                  </p>
                  <h2 className="mb-6 font-serif text-3xl text-dark-brown">What We Offer</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {service.features.map((feat, idx) => {
                      const Icon = OFFERING_ICONS[idx % OFFERING_ICONS.length];
                      return (
                        <div
                          key={feat}
                          className="flex items-start gap-4 border border-sand-beige/80 bg-pure-white p-5 transition-colors hover:border-warm-brown"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-sand-beige bg-ivory-white text-dark-brown">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-dark-brown">{feat}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* D. VISUAL GALLERY & VIDEO */}
              {(service.galleryImages?.length > 0 || service.promotionalVideo?.url) && (
                <section className="space-y-8 border-t border-sand-beige/60 pt-10">
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                      Visual Showcase
                    </p>
                    <h2 className="font-serif text-3xl text-dark-brown">Gallery &amp; Walkthrough</h2>
                  </div>

                  {service.promotionalVideo?.url && (
                    <VideoPlayer
                      src={service.promotionalVideo.url}
                      poster={heroImage}
                      title={`${service.name} Showcase`}
                      className="aspect-video"
                    />
                  )}

                  {service.galleryImages?.length > 0 && (
                    <ImageGallery images={service.galleryImages} title={service.name} />
                  )}
                </section>
              )}

              {/* E. OUR PROCESS */}
              <section className="border-t border-sand-beige/60 pt-10">
                <p className="mb-2 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                  Workflow
                </p>
                <h2 className="mb-6 font-serif text-3xl text-dark-brown">Our Process</h2>
                <div className="space-y-4">
                  {processSteps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="flex gap-5 border border-sand-beige/75 bg-pure-white p-6 transition-colors hover:border-warm-brown/70"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-dark-brown/30 bg-ivory-white font-serif text-lg text-dark-brown">
                        {String(step.stepNumber).padStart(2, '0')}
                      </span>
                      <div>
                        <h3 className="font-serif text-xl text-dark-brown">{step.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sticky Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-28 border border-sand-beige bg-pure-white p-7 shadow-sm">
                <p className="text-[11px] uppercase tracking-editorial text-warm-brown">
                  Consultation &amp; Enquiry
                </p>
                <h3 className="mt-1 font-serif text-2xl text-dark-brown">
                  Commission {service.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                  Speak with our architectural desk to tailor this discipline to your plot, schedule,
                  and budget.
                </p>

                <div className="mt-6 space-y-4 border-y border-sand-beige/50 py-5 text-sm">
                  {service.estimatedDuration && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-charcoal/65">
                        <Clock className="h-4 w-4 text-warm-brown" />
                        Estimated Timeline
                      </span>
                      <span className="font-medium text-dark-brown">{service.estimatedDuration}</span>
                    </div>
                  )}
                  {formattedPrice && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-charcoal/65">Starting From</span>
                      <span className="font-medium text-dark-brown">
                        {formattedPrice}
                        {service.startingPrice?.unit ? ` / ${service.startingPrice.unit}` : ''}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-3">
                  <Link
                    to={`/booking?service=${encodeURIComponent(bookingQueryParam)}`}
                    className="flex w-full items-center justify-center rounded-sm bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                  >
                    Book Consultation
                  </Link>
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.name)}`}
                    className="flex w-full items-center justify-center rounded-sm border border-dark-brown/40 px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-warm-brown hover:text-pure-white"
                  >
                    Enquire About This Service
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* F. RELATED PROJECTS */}
          {relatedProjects.length > 0 && (
            <section className="mt-20 border-t border-sand-beige/60 pt-14">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-2 text-xs uppercase tracking-editorial text-warm-brown">
                    Portfolio
                  </p>
                  <h2 className="font-serif text-3xl text-dark-brown">Related Architectural Works</h2>
                </div>
                <Link
                  to="/portfolio"
                  className="text-xs font-medium uppercase tracking-editorial text-dark-brown underline decoration-sand-beige hover:text-warm-brown"
                >
                  View Full Portfolio
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {relatedProjects.map((proj) => (
                  <ProjectCard key={proj._id} project={proj} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* G. FINAL CTA */}
        <section className="border-t border-sand-beige/60 bg-pure-white py-16 lg:py-24">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-warm-brown">
              Next Step
            </p>
            <h2 className="font-serif text-3xl text-dark-brown sm:text-5xl">
              Ready to Bring Your Vision to Life?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-charcoal/75 sm:text-base">
              Discuss your site requirements with our architects or schedule a dedicated consultation
              slot.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to={`/booking?service=${encodeURIComponent(bookingQueryParam)}`}
                className="rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                Book a Consultation
              </Link>
              <Link
                to={`/contact?service=${encodeURIComponent(service.name)}`}
                className="rounded-sm border border-dark-brown/45 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-warm-brown hover:text-pure-white"
              >
                Send an Enquiry
              </Link>
            </div>
          </div>
        </section>
      </article>
    </>
  );
};
