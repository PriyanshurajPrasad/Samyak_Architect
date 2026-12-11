/**
 * Development / Illustrative Studio Services Fallback
 *
 * Used ONLY when the backend returns zero active services and demo fallback is enabled.
 * Never persisted to MongoDB. Set VITE_ENABLE_DEMO_SERVICES=false to disable.
 */
export const ENABLE_DEMO_SERVICES =
  import.meta.env?.VITE_ENABLE_DEMO_SERVICES !== 'false';

const DEFAULT_PROCESS_STEPS = [
  {
    stepNumber: 1,
    title: 'Initial Discussion',
    description:
      'Aligning on your lifestyle, site context, functional priorities, and project timeline.',
  },
  {
    stepNumber: 2,
    title: 'Understanding Your Requirements',
    description:
      'Detailed brief formulation covering spatial program, daylighting goals, and budget parameters.',
  },
  {
    stepNumber: 3,
    title: 'Concept & Planning',
    description:
      'Translating site analysis into spatial zoning, massing studies, and preliminary layouts.',
  },
  {
    stepNumber: 4,
    title: 'Design Development',
    description:
      'Refining architectural proportions, material palettes, lighting intent, and technical coordination.',
  },
  {
    stepNumber: 5,
    title: 'Final Presentation',
    description:
      'Comprehensive drawings, 3D visuals, and actionable documentation ready for next-stage execution.',
  },
];

export const DEMO_SERVICES = [
  {
    _id: 'demo-svc-architectural-planning',
    isDemo: true,
    serviceNumber: '01',
    name: 'Architectural Planning',
    slug: 'architectural-planning',
    relatedCategory: 'Residential',
    estimatedDuration: '4 – 8 Weeks',
    shortDescription:
      'Site-responsive spatial planning, structural massing, and comprehensive architectural concepts for residential and commercial commissions.',
    detailedDescription:
      'Every enduring building begins with disciplined architectural planning. We evaluate solar orientation, wind direction, setbacks, and site topography to organize spaces that feel naturally lit, balanced, and effortless to inhabit.\n\nFrom early feasibility studies to coordinated building layouts, our planning establishes structural clarity and spatial flow before construction begins.',
    serviceObjectives:
      'Maximize natural daylight, optimize circulation efficiency, and harmonize built form with surrounding terrain.',
    designPhilosophy:
      'Architecture should respond quietly to climate and human ritual—uniting proportion, shelter, and openness.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-arch-cover',
      alt: 'Modern architectural residence planning',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-arch-g1',
        caption: 'Spatial proportion and structural glazing study',
      },
      {
        url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-arch-g2',
        caption: 'Indoor-outdoor pavilion planning',
      },
    ],
    cardVideoUrl: '/videos/service-architectural-planning.mp4',
    promotionalVideo: {
      url: '/videos/service-architectural-planning.mp4',
      publicId: 'demo-svc-arch-vid',
      resourceType: 'video',
    },
    features: [
      'Site analysis & orientation study',
      'Spatial zoning & circulation planning',
      'Building layout & massing studies',
      'Architectural concepts & moodboards',
      'Design development coordination',
      'Ventilation & daylighting strategy',
    ],
    benefits: [
      'Eliminates costly layout changes during construction',
      'Improves natural cross-ventilation and thermal comfort',
      'Maximizes usable carpet area without feeling cramped',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
  {
    _id: 'demo-svc-interior-designing',
    isDemo: true,
    serviceNumber: '02',
    name: 'Interior Designing',
    slug: 'interior-designing',
    relatedCategory: 'Interior',
    estimatedDuration: '6 – 10 Weeks',
    shortDescription:
      'Curated interior environments balancing warm natural materials, bespoke millwork, ambient lighting, and refined living comfort.',
    detailedDescription:
      'Our interior design practice shapes tactile, serene rooms tailored to daily living and hospitality. Rather than treating interiors as surface decoration, we integrate ceiling geometry, concealed joinery, lighting layers, and material palettes into a cohesive architectural whole.\n\nEach room is composed for calm visual rhythm—pairing honed stone, warm timber, linen textures, and brushed bronze accents.',
    serviceObjectives:
      'Craft cohesive, functional interiors that elevate comfort, acoustic warmth, and timeless aesthetic restraint.',
    designPhilosophy:
      'Quiet luxury emerges when honest materials, proportion, and warm indirect light work in harmony.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-int-cover',
      alt: 'Luxury minimalist living room interior design',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-int-g1',
        caption: 'Warm neutral living lounge composition',
      },
      {
        url: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-int-g2',
        caption: 'Minimalist kitchen joinery and stone island',
      },
    ],
    cardVideoUrl: '/videos/service-interior-designing.mp4',
    promotionalVideo: {
      url: '/videos/service-interior-designing.mp4',
      publicId: 'demo-svc-int-vid',
      resourceType: 'video',
    },
    features: [
      'Living room & lounge design',
      'Primary & guest bedroom suites',
      'Modular & bespoke kitchen design',
      'Layered architectural lighting concepts',
      'Material, veneer & stone selection',
      'Custom furniture & joinery planning',
    ],
    benefits: [
      'Unified material palette across every room',
      'Ergonomic kitchen and storage planning',
      'Calibrated warm lighting for day and evening moods',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
  {
    _id: 'demo-svc-2d-floor-plans',
    isDemo: true,
    serviceNumber: '03',
    name: '2D Floor Plans',
    slug: '2d-floor-plans',
    relatedCategory: 'Residential',
    estimatedDuration: '2 – 4 Weeks',
    shortDescription:
      'Precision 2D architectural drafting, furniture placement, room dimensioning, and functional spatial zoning for homes and offices.',
    detailedDescription:
      'A clear, well-proportioned 2D floor plan is the blueprint of every successful space. We produce accurate, scaled architectural plans detailing wall thicknesses, door swings, structural grids, furniture footprints, and ergonomic clearances.\n\nWhether planning a compact urban apartment or a multi-level commercial floor plate, our 2D drawings clarify every square foot.',
    serviceObjectives:
      'Deliver accurate, build-ready spatial layouts with intuitive circulation and zero wasted dead zones.',
    designPhilosophy:
      'Clarity on paper translates directly into effortless movement and structural efficiency on site.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-2d-cover',
      alt: 'Architectural 2D floor plan drafting and blueprints',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-2d-g1',
        caption: 'Proportion study and interior layout alignment',
      },
    ],
    cardVideoUrl: '/videos/service-2d-floor-plans.mp4',
    promotionalVideo: {
      url: '/videos/service-2d-floor-plans.mp4',
      publicId: 'demo-svc-2d-vid',
      resourceType: 'video',
    },
    features: [
      'Residential floor plan layouts',
      'Commercial & office floor plates',
      'Exact room dimensions & clearances',
      'Functional public-private zoning',
      'Furniture & fixture space optimization',
    ],
    benefits: [
      'Clear communication with contractors and structural engineers',
      'Optimized furniture arrangement before civil work starts',
      'Multiple layout iterations for informed decision-making',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
  {
    _id: 'demo-svc-3d-elevation-design',
    isDemo: true,
    serviceNumber: '04',
    name: '3D Elevation Design',
    slug: '3d-elevation-design',
    relatedCategory: 'Exterior',
    estimatedDuration: '2 – 3 Weeks',
    shortDescription:
      'Photorealistic 3D exterior elevation renders, facade articulation, material studies, and architectural lighting visualization.',
    detailedDescription:
      'Visualize your building’s exterior character with precision before a single brick is laid. Our 3D elevation design service explores parapet lines, cantilevered balconies, louver rhythms, cladding textures, and evening facade lighting.\n\nClients receive high-resolution perspective renders showing how stone, timber, concrete, and glass interact under natural daylight and dusk illumination.',
    serviceObjectives:
      'Create distinctive, proportionate exterior facades with realistic material clarity prior to construction.',
    designPhilosophy:
      'An elevation is more than surface styling—it expresses structural depth, shadow, and material honesty.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-3d-cover',
      alt: 'Modern 3D architectural exterior elevation render',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-3d-g1',
        caption: 'Front elevation lighting and material depth',
      },
      {
        url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-3d-g2',
        caption: 'Evening twilight architectural presentation',
      },
    ],
    cardVideoUrl: '/videos/service-3d-elevation-design.mp4',
    promotionalVideo: {
      url: '/videos/service-3d-elevation-design.mp4',
      publicId: 'demo-svc-3d-vid',
      resourceType: 'video',
    },
    features: [
      'Front & corner elevation modeling',
      'Photorealistic exterior visualization',
      'Stone, timber & cladding concepts',
      'Daylight & night lighting renders',
      'Compound wall & gate detailing',
    ],
    benefits: [
      'See exact facade proportions and textures before execution',
      'Compare material combinations effortlessly',
      'Clear visual reference for site elevation teams',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
  {
    _id: 'demo-svc-landscape-architecture',
    isDemo: true,
    serviceNumber: '05',
    name: 'Landscape Architecture',
    slug: 'landscape-architecture',
    relatedCategory: 'Exterior',
    estimatedDuration: '3 – 6 Weeks',
    shortDescription:
      'Sculpted gardens, courtyard water features, permeable stone pathways, and climate-adapted outdoor living environments.',
    detailedDescription:
      'Architecture extends beyond exterior walls into the surrounding land. Our landscape architecture service shapes serene garden courts, shaded pergolas, stepped stone pathways, and tranquil water elements that soften built geometry.\n\nWe select drought-resilient native flora and durable outdoor stone finishes designed to thrive across seasons.',
    serviceObjectives:
      'Integrate native greenery, outdoor seating decks, and microclimate cooling into cohesive exterior spaces.',
    designPhilosophy:
      'Landscape and architecture should blur seamlessly, inviting calm outdoor living throughout the year.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-land-cover',
      alt: 'Contemporary landscape architecture and garden courtyard',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-land-g1',
        caption: 'Terrace deck and garden pathway composition',
      },
    ],
    cardVideoUrl: '/videos/service-landscape-architecture.mp4',
    promotionalVideo: {
      url: '/videos/service-landscape-architecture.mp4',
      publicId: 'demo-svc-land-vid',
      resourceType: 'video',
    },
    features: [
      'Courtyard & residential garden design',
      'Outdoor living decks & pergolas',
      'Hardscape & stone pathway layout',
      'Water bodies & reflection courts',
      'Outdoor landscape lighting plan',
    ],
    benefits: [
      'Reduces ambient heat around living spaces',
      'Creates restorative outdoor entertaining zones',
      'Low-maintenance native plant selection',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
  {
    _id: 'demo-svc-renovation-remodeling',
    isDemo: true,
    serviceNumber: '06',
    name: 'Renovation & Remodeling',
    slug: 'renovation-remodeling',
    relatedCategory: 'Interior',
    estimatedDuration: '4 – 12 Weeks',
    shortDescription:
      'Thoughtful structural reconfiguration, interior modernization, and exterior facade renewal for existing residences and workspaces.',
    detailedDescription:
      'Transforming an existing building requires careful respect for its structural bones alongside fresh spatial vision. We assess existing layouts, daylight bottlenecks, and service lines to unlock generous, contemporary living within your current footprint.\n\nFrom opening cramped partitions to refreshing exterior elevations and kitchen layouts, we guide transformations with clarity.',
    serviceObjectives:
      'Rejuvenate aging structures with improved natural light, modern services, and refined finishes.',
    designPhilosophy:
      'Intelligent remodeling preserves structural value while elevating spatial quality for modern living.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-reno-cover',
      alt: 'Modern renovated living space and interior remodeling',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-reno-g1',
        caption: 'Remodeled living volume with custom timber ceilings',
      },
    ],
    cardVideoUrl: '/videos/service-renovation-remodeling.mp4',
    promotionalVideo: {
      url: '/videos/service-renovation-remodeling.mp4',
      publicId: 'demo-svc-reno-vid',
      resourceType: 'video',
    },
    features: [
      'Existing space & condition assessment',
      'Interior spatial transformation',
      'Exterior facade modernization',
      'Layout & partition optimization',
      'Kitchen, bath & lighting upgrades',
    ],
    benefits: [
      'Dramatically increases natural light and perceived spaciousness',
      'Modernizes electrical, plumbing, and finish durability',
      'Preserves structural strengths to control remodeling costs',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
  {
    _id: 'demo-svc-construction-consultation',
    isDemo: true,
    serviceNumber: '07',
    name: 'Construction Consultation',
    slug: 'construction-consultation',
    relatedCategory: 'Commercial',
    estimatedDuration: 'Ongoing / Milestone-Based',
    shortDescription:
      'Design coordination, execution guidance, material specification advisory, and milestone quality reviews across construction stages.',
    detailedDescription:
      'Bridging architectural intent with on-site reality demands disciplined technical advisory. Our construction consultation service supports homeowners and developers with drawing interpretation, finishing material reviews, and scheduled site design coordination.\n\nWe help keep workmanship aligned with architectural proportions, joinery details, and finish standards.',
    serviceObjectives:
      'Ensure architectural design intent, material specifications, and execution sequencing stay aligned on site.',
    designPhilosophy:
      'Rigorous attention to detail during construction protects the clarity of the architectural vision.',
    coverImage: {
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-svc-cons-cover',
      alt: 'Architectural construction consultation and commercial coordination',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-svc-cons-g1',
        caption: 'Design review and project planning session',
      },
    ],
    cardVideoUrl: '/videos/service-construction-consultation.mp4',
    promotionalVideo: {
      url: '/videos/service-construction-consultation.mp4',
      publicId: 'demo-svc-cons-vid',
      resourceType: 'video',
    },
    features: [
      'Architectural & MEP design coordination',
      'Project planning & stage guidance',
      'Material & finishing specification advice',
      'Site drawing clarification reviews',
      'Vendor & sample alignment guidance',
    ],
    benefits: [
      'Minimizes misinterpretation of architectural drawings on site',
      'Supports informed material and finishing decisions',
      'Maintains design consistency from structure to handover',
    ],
    processSteps: DEFAULT_PROCESS_STEPS,
  },
];

export const getDemoServiceBySlug = (slug) =>
  DEMO_SERVICES.find((item) => item.slug === String(slug || '').toLowerCase()) || null;
