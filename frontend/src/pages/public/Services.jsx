import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Search, X, Info } from 'lucide-react';
import { servicesApi } from '../../api/services.api';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { ServiceCard } from '../../components/services/ServiceCard';
import { SkeletonLoader, EmptyState, ErrorState } from '../../components/common/FeedbackStates';
import { SecondaryButton } from '../../components/common/Buttons';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage } from '../../utils/formatters';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';
import { DEMO_SERVICES, ENABLE_DEMO_SERVICES } from '../../data/demoServices';

const getServiceGridConfig = (index, total) => {
  if (total === 1) return { colSpan: 'md:col-span-12', aspect: 'aspect-[16/9]' };
  if (total === 2) {
    return index === 0
      ? { colSpan: 'md:col-span-7', aspect: 'aspect-[16/10]' }
      : { colSpan: 'md:col-span-5', aspect: 'aspect-[4/3]' };
  }
  if (total === 3) return { colSpan: 'md:col-span-4', aspect: 'aspect-[4/3]' };
  if (total === 4) {
    return index === 0 || index === 3
      ? { colSpan: 'md:col-span-7', aspect: 'aspect-[16/10]' }
      : { colSpan: 'md:col-span-5', aspect: 'aspect-[4/3]' };
  }

  // Asymmetric 7-card editorial rhythm: (7 + 5), (4 + 4 + 4), (6 + 6)
  if (index === 0) return { colSpan: 'md:col-span-7', aspect: 'aspect-[16/10]' };
  if (index === 1) return { colSpan: 'md:col-span-5', aspect: 'aspect-[4/3]' };
  if (index >= 2 && index <= 4) return { colSpan: 'md:col-span-4', aspect: 'aspect-[4/3]' };
  return { colSpan: 'md:col-span-6', aspect: 'aspect-[16/10]' };
};

export const Services = () => {
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [hasBackendServices, setHasBackendServices] = useState(null);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let backendHasRecords = hasBackendServices;
      if (backendHasRecords === null) {
        const probeRes = await servicesApi.getAll({ limit: 1 });
        backendHasRecords = (probeRes.pagination?.total ?? probeRes.data?.length ?? 0) > 0;
        setHasBackendServices(backendHasRecords);
      }

      if (backendHasRecords) {
        const params = { page, limit: 14 };
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        const res = await servicesApi.getAll(params);
        setServices(res.data || []);
        setPagination(res.pagination || null);
        setUsingDemoData(false);
      } else if (ENABLE_DEMO_SERVICES) {
        setUsingDemoData(true);
        setPagination(null);
      } else {
        setServices([]);
        setPagination(null);
        setUsingDemoData(false);
      }
    } catch (err) {
      setUsingDemoData(false);
      setServices([]);
      setError(extractApiErrorMessage(err, 'Unable to load services.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, hasBackendServices]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const filteredDemoServices = useMemo(() => {
    if (!usingDemoData) return [];
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return DEMO_SERVICES;
    return DEMO_SERVICES.filter((svc) =>
      [svc.name, svc.shortDescription, svc.detailedDescription, ...(svc.features || [])]
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  }, [usingDemoData, debouncedSearch]);

  const displayedServices = usingDemoData ? filteredDemoServices : services;

  return (
    <>
      <SEOHead
        title="All Services"
        description="Architectural planning, interior designing, 2D floor plans, 3D elevation design, landscape architecture, renovation, and construction consultation."
      />

      {/* 1. SERVICES EDITORIAL HERO */}
      <section className="relative flex min-h-[65vh] items-end overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.servicesHeroVideo}
            poster={ARCHITECTURAL_MEDIA.aboutStudio}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="Architecture and interior design services showcase video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.aboutStudio}
            alt="Luxury architectural interior and spatial design"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackService)}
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
            <span className="uppercase tracking-editorial text-ivory-white">Services</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              WHAT WE DO
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-5xl lg:text-6xl">
              Thoughtful Design. Exceptional Spaces.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
              From architectural concepts to beautifully crafted interiors, we bring ideas to life
              through thoughtful planning, creative vision and attention to detail.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#our-services"
                className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition-colors duration-300 hover:bg-warm-brown"
              >
                Explore Our Services
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-sm border border-ivory-white/70 bg-ivory-white/10 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white backdrop-blur-sm transition-colors duration-300 hover:bg-ivory-white hover:text-dark-brown"
              >
                Book Consultation
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. ALL SERVICES ASYMMETRIC EDITORIAL SECTION */}
      <section id="our-services" className="bg-ivory-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <SectionHeading
                eyebrow="OUR EXPERTISE"
                title="Services Designed Around Your Vision"
                subtitle="Explore our comprehensive architectural and design services, carefully developed to transform spaces into meaningful experiences."
              />
              {usingDemoData && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 py-2 text-xs text-dark-brown">
                  <Info className="h-3.5 w-3.5 shrink-0 text-warm-brown" />
                  <span>Showing illustrative discipline scopes until studio services are published in Admin</span>
                </div>
              )}
            </div>

            <div className="relative min-w-[260px]">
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
                placeholder="Search architectural services..."
                aria-label="Search architectural services"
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
          </div>

          {loading ? (
            <SkeletonLoader count={6} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchServices} />
          ) : displayedServices.length === 0 ? (
            <EmptyState
              title="No matching services found"
              description="Try clearing your search filter to view all seven architectural and design disciplines."
              action={
                <SecondaryButton
                  onClick={() => {
                    setSearch('');
                    setPage(1);
                  }}
                >
                  Show All Services
                </SecondaryButton>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                {displayedServices.map((service, idx) => {
                  const { colSpan, aspect } = getServiceGridConfig(idx, displayedServices.length);
                  return (
                    <div key={service._id} className={colSpan}>
                      <ServiceCard
                        service={service}
                        index={idx}
                        aspectClass={aspect}
                        className="h-full"
                      />
                    </div>
                  );
                })}
              </div>
              {!usingDemoData && <Pagination pagination={pagination} onPageChange={setPage} />}
            </>
          )}
        </div>
      </section>

      {/* 3. FINAL CTA */}
      <section className="border-t border-sand-beige/60 bg-pure-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 overflow-hidden border border-sand-beige bg-ivory-white lg:grid-cols-12"
          >
            {/* Left Editorial Content & Action Pathways */}
            <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-7 lg:p-14">
              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                  Begin With Clarity
                </p>
                <h2 className="font-serif text-3xl leading-[1.08] text-dark-brown sm:text-4xl lg:text-5xl">
                  Ready to Bring Your Vision to Life?
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-charcoal/80 sm:text-base">
                  Book a one-on-one consultation with our architectural team or send us your site
                  brief to receive tailored spatial guidance.
                </p>

                <div className="my-8 grid grid-cols-1 divide-y divide-sand-beige/75 border-y border-sand-beige/75 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="py-4 sm:pr-6">
                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                      01 &bull; Consultation
                    </p>
                    <p className="mt-1.5 font-serif text-lg text-dark-brown">
                      Dedicated Studio Session
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                      Discuss spatial priorities, plot feasibility, and design direction online or in
                      person.
                    </p>
                  </div>
                  <div className="py-4 sm:pl-6">
                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                      02 &bull; Direct Brief
                    </p>
                    <p className="mt-1.5 font-serif text-lg text-dark-brown">
                      Written Project Enquiry
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                      Share plot dimensions, target scope, and timeline for a structured initial
                      response.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2.5 bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
                >
                  Book a Consultation
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 border border-dark-brown/45 bg-pure-white px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:border-warm-brown hover:bg-warm-brown hover:text-pure-white"
                >
                  Send an Enquiry
                </Link>
                <Link
                  to="/portfolio"
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-warm-brown transition hover:text-dark-brown"
                >
                  Selected Works
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Architectural Visual Frame */}
            <div className="group relative min-h-[300px] overflow-hidden bg-charcoal sm:min-h-[360px] lg:col-span-5 lg:min-h-full">
              <img
                src={ARCHITECTURAL_MEDIA.fallbackProject}
                alt="Contemporary architectural pavilion with glass facade and warm interior light"
                loading="lazy"
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.aboutStudio)}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-transparent"
                aria-hidden="true"
              />

              <div className="relative z-10 flex h-full items-end p-6 sm:p-8">
                <div className="w-full border border-sand-beige/35 bg-charcoal/75 p-5 text-ivory-white backdrop-blur-sm">
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                    Tailored Architectural Advisory
                  </p>
                  <p className="mt-2 font-serif text-lg leading-snug text-ivory-white">
                    Residential villas, commercial workspaces, bespoke interiors, and landscape
                    environments crafted from concept to handover.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};
