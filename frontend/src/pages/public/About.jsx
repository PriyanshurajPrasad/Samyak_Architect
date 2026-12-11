import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Compass,
  DraftingCompass,
  Leaf,
  Building2,
  Sun,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { useSettings } from '../../context/SettingsContext';
import { ARCHITECTURAL_MEDIA, handleImageFallback } from '../../utils/mediaFallbacks';

const STUDIO_PRINCIPLES = [
  {
    icon: Sun,
    title: 'Solar & Climatic Intelligence',
    detail:
      'Every floor plate is oriented around daylight arcs, prevailing breezes, and passive thermal comfort.',
  },
  {
    icon: Layers,
    title: 'Material Honesty',
    detail:
      'Natural stone, sustainably sourced timber, lime plaster, and exposed concrete detailed to age with grace.',
  },
  {
    icon: ShieldCheck,
    title: 'Precision & Transparency',
    detail:
      'Clear 2D/3D documentation, structured milestones, and disciplined coordination from concept to handover.',
  },
];

const ETHOS_PILLARS = [
  {
    number: '01',
    title: 'Spatial Proportion',
    subtitle: 'Daylight • Volume • Sightlines',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Modern villa spatial proportion and cantilevered courtyard',
    description:
      'Harmonizing ceiling heights, sightlines, and natural light so every room feels calm, generous, and grounded.',
    focusPoints: ['Passive daylight calibration', 'Cross-ventilation corridors'],
  },
  {
    number: '02',
    title: 'Crafted Materiality',
    subtitle: 'Stone • Timber • Detail',
    image:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Warm minimalist interior material palette and joinery',
    description:
      'Curating tactile stone, warm timber, and bespoke joinery that unite exterior architecture with interior warmth.',
    focusPoints: ['Natural honed surfaces', 'Bespoke architectural millwork'],
  },
  {
    number: '03',
    title: 'Disciplined Delivery',
    subtitle: 'Clarity • Precision • Advisory',
    image:
      'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Architectural drafting and technical coordination',
    description:
      'Guiding homeowners and commercial clients through clear technical milestones without ambiguity.',
    focusPoints: ['Scaled 2D & 3D documentation', 'Milestone coordination'],
  },
];

const PHASES = [
  {
    step: '01',
    icon: Compass,
    focusLabel: 'Discovery & Site Analysis',
    title: 'Site Study & Brief Alignment',
    description:
      'Evaluating plot orientation, solar path, zoning parameters, and functional aspirations before drawing a single line.',
    deliverables: [
      'Site orientation & daylight analysis',
      'Spatial program & lifestyle brief',
      'Contextual & zoning feasibility review',
    ],
    image: '/images/about-methodology-stage-01.jpg',
    imageAlt: 'Contemporary architectural residence entrance with stone framing, timber doorway, and evening lighting',
    containImage: true,
    caption: 'Establishing plot geometry, daylight orientation, and functional priorities.',
  },
  {
    step: '02',
    icon: DraftingCompass,
    focusLabel: 'Spatial & Volumetric Design',
    title: '2D Planning & 3D Visualization',
    description:
      'Translating spatial flow into precise 2D floor plans and sculptural 3D elevation studies so every detail is clear.',
    deliverables: [
      'Dimensioned 2D floor plan layouts',
      'Volumetric 3D exterior elevation studies',
      'Circulation, sightline & proportion checks',
    ],
    image: ARCHITECTURAL_MEDIA.fallbackProject,
    imageAlt: 'Contemporary architectural massing and exterior glazing concept',
    caption: 'Refining room zoning alongside three-dimensional massing and facade studies.',
  },
  {
    step: '03',
    icon: Leaf,
    focusLabel: 'Materiality & Landscape',
    title: 'Interior & Landscape Integration',
    description:
      'Curating interior surfaces, lighting, millwork, and outdoor greenery into one unified architectural narrative.',
    deliverables: [
      'Surface palette & lighting layer curation',
      'Custom joinery & spatial detail drawings',
      'Courtyard, terrace & landscape coordination',
    ],
    image: '/images/about-methodology-stage-03.jpg',
    imageAlt: 'Timber-framed elevated pavilion terrace and sloped roof architectural exterior with natural stone landscape',
    containImage: true,
    caption: 'Harmonizing warm interiors, tactile materials, and planted outdoor thresholds.',
  },
  {
    step: '04',
    icon: Building2,
    focusLabel: 'Execution Advisory',
    title: 'Construction Consultation',
    description:
      'Detailed technical coordination and advisory support across execution and remodeling milestones.',
    deliverables: [
      'Design intent & drawing coordination',
      'Material finish & detailing guidance',
      'Milestone reviews through completion',
    ],
    image: ARCHITECTURAL_MEDIA.aboutStudio,
    imageAlt: 'Completed modern architectural residence bathed in warm evening light',
    caption: 'Guiding site coordination so built craftsmanship reflects the design vision.',
  },
];

function MethodologyShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const activePhase = PHASES[activeIndex] || PHASES[0];
  const ActiveIcon = activePhase.icon;
  const progressPercent = ((activeIndex + 1) / PHASES.length) * 100;

  const handleNextPhase = () => {
    setActiveIndex((prev) => (prev + 1) % PHASES.length);
  };

  return (
    <section className="bg-ivory-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Methodology"
            title="How We Work"
            subtitle="A disciplined four-stage process tailored to residential and commercial commissions."
            className="mb-0"
          />

          <div className="flex items-center gap-4 border-b border-sand-beige/70 pb-3 lg:border-b-0 lg:pb-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
              Stage {activePhase.step} of 0{PHASES.length}
            </span>
            <div className="h-1 w-24 overflow-hidden bg-sand-beige/60">
              <div
                className="h-full bg-dark-brown transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Interactive Stepped Timeline Selector */}
        <div
          role="tablist"
          aria-label="Architectural methodology stages"
          className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {PHASES.map((phase, idx) => {
            const Icon = phase.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={phase.step}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`group relative flex flex-col items-start border p-5 text-left transition-all duration-300 ${
                  isActive
                    ? 'border-dark-brown bg-pure-white shadow-card'
                    : 'border-sand-beige/75 bg-pure-white/55 hover:border-warm-brown hover:bg-pure-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] transition-colors duration-300 ${
                    isActive ? 'bg-warm-brown' : 'bg-transparent group-hover:bg-sand-beige'
                  }`}
                />
                <div className="mb-4 flex w-full items-center justify-between">
                  <span
                    className={`font-serif text-2xl transition-colors ${
                      isActive ? 'text-dark-brown' : 'text-warm-brown/80 group-hover:text-warm-brown'
                    }`}
                  >
                    {phase.step}
                  </span>
                  <div
                    className={`flex h-9 w-9 items-center justify-center border transition-colors duration-300 ${
                      isActive
                        ? 'border-dark-brown bg-dark-brown text-ivory-white'
                        : 'border-sand-beige bg-ivory-white text-dark-brown group-hover:border-warm-brown'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                  {phase.focusLabel}
                </span>
                <span className="mt-1.5 font-serif text-lg leading-snug text-dark-brown">
                  {phase.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Asymmetric Showcase */}
        <div className="overflow-hidden border border-sand-beige/80 bg-pure-white shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePhase.step}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Architectural Visual Panel */}
              <div className="flex flex-col bg-charcoal lg:col-span-6">
                <div
                  className={`relative flex-1 overflow-hidden ${
                    activePhase.containImage
                      ? 'h-[360px] p-4 sm:h-[440px] sm:p-6 lg:h-[460px]'
                      : 'h-[320px] sm:h-[400px] lg:h-[460px]'
                  }`}
                >
                  {activePhase.containImage && (
                    <>
                      <img
                        src={activePhase.image}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
                      />
                      <div className="absolute inset-0 bg-charcoal/55" aria-hidden="true" />
                    </>
                  )}

                  <img
                    src={activePhase.image}
                    alt={activePhase.imageAlt}
                    loading="lazy"
                    onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                    className={`relative z-10 h-full w-full transition-transform duration-700 ${
                      activePhase.containImage
                        ? 'object-contain drop-shadow-2xl hover:scale-[1.02]'
                        : 'object-cover hover:scale-[1.03]'
                    }`}
                  />
                </div>

                <div className="border-t border-sand-beige/20 bg-charcoal px-6 py-4 sm:px-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="border border-sand-beige/40 bg-charcoal/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory-white">
                      Stage {activePhase.step}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.2em] text-sand-beige">
                      {activePhase.focusLabel}
                    </span>
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-ivory-white/90">
                    {activePhase.caption}
                  </p>
                </div>
              </div>

              {/* Specification & Deliverables Panel */}
              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-6 lg:p-10">
                <div>
                  <div className="mb-6 flex items-center justify-between border-b border-sand-beige/55 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center bg-ivory-white text-dark-brown">
                        <ActiveIcon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                          {activePhase.focusLabel}
                        </p>
                        <p className="text-xs text-charcoal/65">Architectural Workflow</p>
                      </div>
                    </div>
                    <span className="font-serif text-4xl leading-none text-sand-beige">
                      {activePhase.step}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl leading-snug text-dark-brown sm:text-3xl">
                    {activePhase.title}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal/80">
                    {activePhase.description}
                  </p>

                  <div className="mt-7 border-t border-sand-beige/50 pt-6">
                    <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-dark-brown">
                      Key Stage Focus
                    </p>
                    <ul className="space-y-3">
                      {activePhase.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-sm text-charcoal/85">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 bg-warm-brown"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-sand-beige/55 pt-6">
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-2.5 bg-dark-brown px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-ivory-white transition-colors hover:bg-warm-brown"
                  >
                    Book Stage Consultation
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleNextPhase}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-dark-brown transition-colors hover:text-warm-brown"
                  >
                    {activeIndex === PHASES.length - 1 ? 'Review From Stage 01' : 'Next Stage'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

const DISCIPLINES = [
  {
    number: '01',
    name: 'Architectural Planning',
    slug: 'architectural-planning',
    summary: 'Site-responsive spatial zoning, structural clarity, and daylight orchestration.',
  },
  {
    number: '02',
    name: 'Interior Designing',
    slug: 'interior-designing',
    summary: 'Bespoke living environments, tactile finishes, lighting, and custom millwork.',
  },
  {
    number: '03',
    name: '2D Floor Plans',
    slug: '2d-floor-plans',
    summary: 'Dimensioned spatial layouts engineered for circulation efficiency and comfort.',
  },
  {
    number: '04',
    name: '3D Elevation Design',
    slug: '3d-elevation-design',
    summary: 'Photorealistic exterior facade compositions, massing, and material visualization.',
  },
  {
    number: '05',
    name: 'Landscape Architecture',
    slug: 'landscape-architecture',
    summary: 'Sculpted courtyards, garden thresholds, and indoor-outdoor microclimates.',
  },
  {
    number: '06',
    name: 'Renovation & Remodeling',
    slug: 'renovation-remodeling',
    summary: 'Thoughtful spatial transformation and structural renewal for existing properties.',
  },
  {
    number: '07',
    name: 'Construction Consultation',
    slug: 'construction-consultation',
    summary: 'Technical coordination, material advisory, and milestone design alignment.',
  },
];

export const About = () => {
  const { settings } = useSettings();
  const prefersReducedMotion = useReducedMotion();
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const companyName = settings?.companyName || 'Our Architecture Studio';
  const currentPillar = ETHOS_PILLARS[activePillarIndex] || ETHOS_PILLARS[0];

  return (
    <>
      <SEOHead
        title="About Studio"
        description={`Learn about ${companyName}, our architectural philosophy, and integrated interior and exterior design process.`}
      />

      {/* 1. EDITORIAL ARCHITECTURAL HERO */}
      <section className="relative flex min-h-[68vh] items-end overflow-hidden bg-charcoal text-ivory-white">
        {!prefersReducedMotion && !heroVideoError ? (
          <video
            src={ARCHITECTURAL_MEDIA.aboutHeroVideo}
            poster={ARCHITECTURAL_MEDIA.aboutStudio}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setHeroVideoError(true)}
            aria-label="About studio architectural showcase video"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            src={ARCHITECTURAL_MEDIA.aboutStudio}
            alt="Contemporary architecture residence and courtyard"
            onError={handleImageFallback(ARCHITECTURAL_MEDIA.heroImage)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/55 to-charcoal/35"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-sand-beige">
            <Link to="/" className="uppercase tracking-editorial hover:text-ivory-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="uppercase tracking-editorial text-ivory-white">About</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-sand-beige">
              ABOUT THE PRACTICE
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] text-ivory-white sm:text-5xl lg:text-6xl">
              Quiet Luxury, Structural Clarity, Enduring Architecture.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory-white/85 sm:text-base">
              {settings?.companyDescription ||
                'We are a multidisciplinary architecture and interior design practice dedicated to residential, commercial, and landscape environments.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                Explore Portfolio
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-sm border border-ivory-white/70 bg-ivory-white/10 px-7 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white backdrop-blur-sm transition hover:bg-ivory-white hover:text-dark-brown"
              >
                Book Consultation
              </Link>
              <a
                href="#design-philosophy"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-sand-beige transition hover:text-ivory-white"
              >
                <span>Our Philosophy</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. ASYMMETRIC STUDIO PHILOSOPHY & LAYERED VISUALS */}
      <section id="design-philosophy" className="bg-pure-white py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="relative pb-10 sm:pr-10 lg:col-span-6"
          >
            <div className="overflow-hidden border border-sand-beige bg-ivory-white p-2.5">
              <img
                src={ARCHITECTURAL_MEDIA.aboutAtelier}
                alt="Architectural drafting and material study"
                loading="lazy"
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-4 overflow-hidden border border-sand-beige bg-pure-white p-2 shadow-card sm:absolute sm:bottom-0 sm:right-0 sm:mt-0 sm:w-56">
              <img
                src={ARCHITECTURAL_MEDIA.fallbackService}
                alt="Minimalist luxury interior detailing"
                loading="lazy"
                onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </motion.div>

          <div className="space-y-6 lg:col-span-6 lg:pl-4">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                Design Philosophy
              </p>
              <h2 className="font-serif text-3xl text-dark-brown sm:text-4xl lg:text-[2.65rem] lg:leading-tight">
                Spaces Shaped by Light, Proportion, and Context
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-charcoal/80 sm:text-base">
              Great architecture feels effortless yet deliberate. We prioritize natural daylight, cross
              ventilation, tactile materials, and spatial generosity over fleeting ornamentation.
            </p>

            <div className="divide-y divide-sand-beige/50 border-y border-sand-beige/60">
              {STUDIO_PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4 py-4">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-sand-beige bg-ivory-white text-dark-brown">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl text-dark-brown">{item.title}</h3>
                      <p className="mt-1 text-sm text-charcoal/75">{item.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-sm bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-warm-brown"
              >
                Explore Services
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-sm border border-dark-brown/40 px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-warm-brown hover:text-pure-white"
              >
                Start a Conversation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE EDITORIAL PRACTICE PILLARS */}
      <section className="bg-charcoal py-20 text-ivory-white lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left: Interactive Architectural Image Frame */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden border border-sand-beige/30 bg-dark-brown">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentPillar.number}
                    src={currentPillar.image}
                    alt={currentPillar.imageAlt}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    onError={handleImageFallback(ARCHITECTURAL_MEDIA.fallbackProject)}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div
                  className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-4 border border-sand-beige/30 bg-charcoal/85 px-5 py-4 backdrop-blur-sm">
                  <div>
                    <p className="text-[10px] uppercase tracking-editorial text-warm-brown">
                      Conviction {currentPillar.number}
                    </p>
                    <p className="mt-0.5 font-serif text-2xl text-ivory-white">
                      {currentPillar.title}
                    </p>
                  </div>
                  <span className="text-[11px] uppercase tracking-refined text-sand-beige">
                    {currentPillar.subtitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Interactive Conviction Selector */}
            <div className="space-y-8 lg:col-span-6 lg:pl-6">
              <SectionHeading
                eyebrow="Practice Pillars"
                title="How We Think About Space"
                subtitle="Three architectural convictions guiding every residential and commercial commission."
                light
              />

              <div className="space-y-3" role="tablist" aria-label="Studio convictions">
                {ETHOS_PILLARS.map((pillar, idx) => {
                  const isActive = activePillarIndex === idx;
                  return (
                    <button
                      key={pillar.number}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActivePillarIndex(idx)}
                      className={`group w-full border text-left transition-all duration-300 ${
                        isActive
                          ? 'border-sand-beige bg-ivory-white text-charcoal shadow-subtle'
                          : 'border-sand-beige/25 bg-dark-brown/45 text-ivory-white hover:border-warm-brown/70 hover:bg-dark-brown/75'
                      }`}
                    >
                      <div className="flex items-start gap-5 p-6">
                        <span
                          className={`font-serif text-3xl leading-none transition-colors ${
                            isActive ? 'text-warm-brown' : 'text-sand-beige/70 group-hover:text-warm-brown'
                          }`}
                        >
                          {pillar.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <h3
                              className={`font-serif text-2xl transition-colors ${
                                isActive ? 'text-dark-brown' : 'text-ivory-white'
                              }`}
                            >
                              {pillar.title}
                            </h3>
                            <ArrowRight
                              className={`h-4 w-4 shrink-0 transition-transform ${
                                isActive
                                  ? 'translate-x-0 text-dark-brown'
                                  : '-translate-x-1 text-sand-beige/60 group-hover:translate-x-0'
                              }`}
                            />
                          </div>

                          <p
                            className={`mt-2 text-sm leading-relaxed ${
                              isActive ? 'text-charcoal/80' : 'text-sand-beige/80'
                            }`}
                          >
                            {pillar.description}
                          </p>

                          {isActive && (
                            <motion.div
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.25 }}
                              className="mt-4 flex flex-wrap gap-2 border-t border-sand-beige/60 pt-3"
                            >
                              {pillar.focusPoints.map((pt) => (
                                <span
                                  key={pt}
                                  className="border border-sand-beige bg-pure-white px-3 py-1 text-[11px] uppercase tracking-refined text-dark-brown"
                                >
                                  {pt}
                                </span>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FOUR-STAGE METHODOLOGY */}
      <MethodologyShowcase />

      {/* 5. MULTIDISCIPLINARY SCOPE & CTA */}
      <section className="border-t border-sand-beige/60 bg-pure-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Editorial CTA Column */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="lg:sticky lg:top-28 lg:col-span-5"
            >
              <p className="mb-3 text-xs font-medium uppercase tracking-editorial text-warm-brown">
                Integrated Practice
              </p>
              <h2 className="font-serif text-3xl leading-[1.08] text-dark-brown sm:text-4xl lg:text-5xl">
                Let&apos;s Shape Your Next Space.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-charcoal/80 sm:text-base">
                From conceptual architecture to bespoke interiors and execution guidance, explore how
                our studio disciplines collaborate as one cohesive practice.
              </p>

              <div className="mt-8 border border-dark-brown bg-dark-brown p-7 text-ivory-white sm:p-8">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-sand-beige">
                  Begin Your Commission
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-ivory-white/85">
                  Schedule an initial design consultation or share your plot details and vision with
                  our studio team.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/booking"
                    className="inline-flex items-center gap-2.5 bg-ivory-white px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-dark-brown transition hover:bg-sand-beige"
                  >
                    Book Consultation
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 border border-sand-beige/60 px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:border-warm-brown hover:bg-warm-brown"
                  >
                    Contact Our Studio
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Right Interactive Disciplines Index */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden border border-sand-beige/80 bg-ivory-white/40">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-beige/70 bg-ivory-white px-6 py-4 sm:px-8">
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-dark-brown">
                    Studio Disciplines &mdash; 01 to 0{DISCIPLINES.length}
                  </span>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown transition hover:text-dark-brown"
                  >
                    All Services
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="divide-y divide-sand-beige/65">
                  {DISCIPLINES.map((discipline, idx) => (
                    <motion.div
                      key={discipline.slug}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.35, delay: idx * 0.04 }}
                    >
                      <Link
                        to={`/services/${discipline.slug}`}
                        className="group flex items-center justify-between gap-5 px-6 py-5 transition-colors duration-300 hover:bg-ivory-white sm:px-8 sm:py-6"
                      >
                        <div className="flex items-start gap-4 sm:gap-6">
                          <span className="mt-0.5 w-8 shrink-0 font-serif text-xl text-warm-brown transition-colors group-hover:text-dark-brown sm:text-2xl">
                            {discipline.number}
                          </span>
                          <div>
                            <h3 className="font-serif text-xl text-dark-brown transition-colors group-hover:text-warm-brown sm:text-2xl">
                              {discipline.name}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-charcoal/70 sm:text-sm">
                              {discipline.summary}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:inline">
                            Explore
                          </span>
                          <span className="flex h-9 w-9 items-center justify-center border border-sand-beige bg-pure-white text-dark-brown transition-all duration-300 group-hover:border-dark-brown group-hover:bg-dark-brown group-hover:text-ivory-white">
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
