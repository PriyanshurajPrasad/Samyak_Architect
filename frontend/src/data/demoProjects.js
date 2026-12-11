/**
 * Development / Concept Showcase Fallback Projects
 *
 * Used ONLY when the backend returns zero published projects and demo fallback is enabled.
 * Never persisted to MongoDB and always labeled as "Concept Project" in the UI.
 * To disable demo fallback explicitly, set VITE_ENABLE_DEMO_PROJECTS=false in frontend/.env.
 */
export const ENABLE_DEMO_FALLBACK =
  import.meta.env?.VITE_ENABLE_DEMO_PROJECTS !== 'false';

export const DEMO_PROJECTS = [
  {
    _id: 'demo-courtyard-residence',
    isDemo: true,
    title: 'The Modern Courtyard Residence',
    slug: 'modern-courtyard-residence',
    shortDescription:
      'An inward-looking tropical residence organized around a sunlit double-height courtyard, shaded verandas, and tactile board-formed concrete.',
    fullDescription:
      'Designed around an arid-climate courtyard typology, The Modern Courtyard Residence balances privacy from the street with generous daylight deep inside the living volume. A central water court cools prevailing breezes before they move across open-plan living and dining pavilions.\n\nWarm Burma teak louvers temper harsh western sun while framing views of native frangipani trees. Every transition between indoor stone flooring and outdoor stepped terraces is level and continuous.',
    architecturalConcept:
      'Climate-responsive courtyard architecture uniting thermal mass, cross-ventilation, and understated luxury.',
    designApproach:
      'Layered spatial sequence from compressed entry threshold to expansive double-height courtyard heart.',
    category: 'Residential',
    location: 'Ahmedabad, Gujarat',
    areaSqFt: 3200,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: true,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-courtyard-cover',
      alt: 'The Modern Courtyard Residence twilight architectural exterior',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-courtyard-g1',
        caption: 'Double-height courtyard pavilion and glazed facade',
      },
      {
        url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-courtyard-g2',
        caption: 'Outdoor shaded veranda overlooking garden lawn',
      },
      {
        url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-courtyard-g3',
        caption: 'Warm timber ceiling and stone living lounge',
      },
    ],
    videos: [
      {
        url: '/videos/hero-architecture.mp4',
        publicId: 'demo-courtyard-vid',
        resourceType: 'video',
        caption: 'Architectural Exterior & Courtyard Walkthrough',
      },
    ],
    beforeImages: [
      {
        url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80',
        publicId: 'demo-courtyard-before',
        caption: 'Initial site framing and structural planning phase',
      },
    ],
    afterImages: [
      {
        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-courtyard-after',
        caption: 'Completed timber and stone residence facade',
      },
    ],
    specifications: {
      architecturalStyle: 'Contemporary Tropical Modernism',
      structuralSystem: 'Reinforced Concrete & Cantilevered Steel',
      materialsUsed: ['Exposed Concrete', 'Burma Teak', 'Kota Stone', 'Low-E Glass'],
      floors: 2,
      durationMonths: 14,
      sustainabilityFeatures: [
        'Central evaporative courtyard cooling',
        'Deep cantilevered solar overhangs',
        'Rainwater harvesting recharge pit',
      ],
      clientSector: 'Private Residential',
    },
  },
  {
    _id: 'demo-contemporary-villa',
    isDemo: true,
    title: 'The Contemporary Villa',
    slug: 'contemporary-villa',
    shortDescription:
      'Cantilevered horizontal planes, travertine cladding, and serene poolside living crafted for effortless indoor-outdoor harmony.',
    fullDescription:
      'Set on a corner plot in Vadodara, The Contemporary Villa composes clean interlocking volumes that float above a tranquil reflection pool. Large pocket glazing dissolves the boundary between the main family lounge and the landscaped terrace.\n\nInside, a neutral palette of honed travertine, warm walnut millwork, and diffused cove lighting creates calm, gallery-like proportions across two levels.',
    architecturalConcept:
      'Sculptural horizontal massing anchored by natural stone and uninterrupted garden vistas.',
    designApproach:
      'Open-span structural grid allowing column-free corner glazing toward the south-east lawn.',
    category: 'Residential',
    location: 'Vadodara, Gujarat',
    areaSqFt: 2800,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: true,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-villa-cover',
      alt: 'The Contemporary Villa poolside facade',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-villa-g1',
        caption: 'Evening reflection pool and cantilevered upper deck',
      },
      {
        url: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-villa-g2',
        caption: 'Living pavilion opening onto the terrace',
      },
    ],
    videos: [
      {
        url: '/videos/hero-architecture.mp4',
        publicId: 'demo-villa-vid',
        resourceType: 'video',
        caption: 'Villa Twilight Walkthrough',
      },
    ],
    beforeImages: [],
    afterImages: [],
    specifications: {
      architecturalStyle: 'Minimalist Modern Villa',
      structuralSystem: 'Post-Tensioned Concrete Slab',
      materialsUsed: ['Honed Travertine', 'Walnut Veneer', 'Anodized Aluminum'],
      floors: 2,
      durationMonths: 12,
      sustainabilityFeatures: ['Double-glazed solar control glass', 'LED architectural lighting'],
      clientSector: 'Private Residential',
    },
  },
  {
    _id: 'demo-urban-workspace',
    isDemo: true,
    title: 'The Urban Workspace',
    slug: 'urban-workspace',
    shortDescription:
      'A daylight-filled commercial studio and executive headquarters combining acoustic timber baffles with crisp structural glazing.',
    fullDescription:
      'The Urban Workspace reimagines commercial office architecture as an inspiring, hospitality-grade environment. A double-height arrival atrium draws northern daylight deep into collaborative studio tables and enclosed acoustic meeting pods.\n\nWarm oak paneling, terracotta accents, and biophilic planter troughs soften the concrete shell while supporting focused creative work.',
    architecturalConcept:
      'Human-centric commercial architecture prioritizing daylight, acoustics, and spatial flexibility.',
    designApproach:
      'Modular timber ceiling grid integrating acoustic absorption, linear lighting, and MEP services.',
    category: 'Commercial',
    location: 'Surat, Gujarat',
    areaSqFt: 4500,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: true,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-workspace-cover',
      alt: 'The Urban Workspace commercial interior and glazing',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-workspace-g1',
        caption: 'Executive boardroom with natural daylight',
      },
      {
        url: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-workspace-g2',
        caption: 'Collaborative studio lounge and bespoke millwork',
      },
    ],
    videos: [],
    beforeImages: [],
    afterImages: [],
    specifications: {
      architecturalStyle: 'Contemporary Commercial',
      structuralSystem: 'Composite Steel & Glass Curtain Wall',
      materialsUsed: ['White Oak', 'Acoustic Felt', 'Brushed Bronze', 'Terrazzo'],
      floors: 3,
      durationMonths: 10,
      sustainabilityFeatures: ['Daylight-harvesting sensors', 'Low-VOC finishes'],
      clientSector: 'Corporate & Studio',
    },
  },
  {
    _id: 'demo-minimalist-living-space',
    isDemo: true,
    title: 'The Minimalist Living Space',
    slug: 'minimalist-living-space',
    shortDescription:
      'Bespoke interior architecture celebrating raw plaster textures, sculptural joinery, and quiet monochrome warmth.',
    fullDescription:
      'Conceived as a sanctuary above the city, The Minimalist Living Space strips away visual clutter in favor of pure proportion and tactile materials. Lime-washed walls, monolithic kitchen stone islands, and concealed storage cabinetry establish seamless calm.\n\nCustom bronze hardware and linen drapery introduce subtle warmth against an ivory and sand backdrop.',
    architecturalConcept:
      'Quiet minimalism grounded in bespoke joinery, natural textures, and calibrated warm lighting.',
    designApproach:
      'Full-height concealed doors and integrated wall paneling to unify circulation paths.',
    category: 'Interior',
    location: 'Ahmedabad, Gujarat',
    areaSqFt: 1800,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: true,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-interior-cover',
      alt: 'The Minimalist Living Space luxury living room interior',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-interior-g1',
        caption: 'Curated living lounge in ivory and warm walnut',
      },
      {
        url: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-interior-g2',
        caption: 'Monolithic stone island and minimalist kitchen cabinetry',
      },
    ],
    videos: [],
    beforeImages: [
      {
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80',
        publicId: 'demo-interior-before',
        caption: 'Pre-renovation bare shell apartment space',
      },
    ],
    afterImages: [
      {
        url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-interior-after',
        caption: 'Transformed luxury living environment',
      },
    ],
    specifications: {
      architecturalStyle: 'Warm Minimalist Interior',
      structuralSystem: 'Interior Fit-Out & Custom Millwork',
      materialsUsed: ['Lime Plaster', 'Natural Oak', 'Italian Marble', 'Brushed Brass'],
      floors: 1,
      durationMonths: 5,
      sustainabilityFeatures: ['FSC-certified timber veneers', 'Zero-VOC mineral paints'],
      clientSector: 'Residential Interior',
    },
  },
  {
    _id: 'demo-modern-exterior',
    isDemo: true,
    title: 'The Modern Exterior',
    slug: 'modern-exterior',
    shortDescription:
      'Architectural facade transformation featuring vertical timber fins, cantilevered pergolas, and layered landscape lighting.',
    fullDescription:
      'The Modern Exterior focuses on the sculptural expression of building envelope and site approach. A rhythmic screen of thermally modified timber fins provides solar shading while creating dynamic shadow patterns throughout the day.\n\nStepped limestone planters and architectural uplighting elevate the evening arrival experience.',
    architecturalConcept:
      'Facade articulation combining solar shading screens, deep overhangs, and grounded stone plinths.',
    designApproach:
      'Precision 3D elevation modeling and material weathering studies prior to facade fabrication.',
    category: 'Exterior',
    location: 'Vadodara, Gujarat',
    areaSqFt: 2500,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-exterior-cover',
      alt: 'The Modern Exterior architectural elevation design',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-exterior-g1',
        caption: 'Front elevation composition with landscaped approach',
      },
    ],
    videos: [],
    beforeImages: [],
    afterImages: [],
    specifications: {
      architecturalStyle: 'Contemporary Elevation Architecture',
      structuralSystem: 'Steel Pergola & Facade Cladding System',
      materialsUsed: ['Thermowood Fins', 'Natural Limestone', 'Charcoal Steel'],
      floors: 2,
      durationMonths: 6,
      sustainabilityFeatures: ['Passive western facade shading'],
      clientSector: 'Exterior & Elevation',
    },
  },
  {
    _id: 'demo-luxury-retreat',
    isDemo: true,
    title: 'The Luxury Retreat',
    slug: 'luxury-retreat',
    shortDescription:
      'A serene weekend sanctuary framed by stone colonnades, native planting, and panoramic garden terraces.',
    fullDescription:
      'Created as a restorative weekend retreat outside the city, this residence embraces slow living and expansive horizon views. Deep shaded verandas wrap the primary sleeping and dining pavilions, creating sheltered outdoor rooms usable across seasons.\n\nLocal stone masonry anchors the home to its terrain while warm timber soffits cast an intimate glow at dusk.',
    architecturalConcept:
      'Pavilion-style retreat architecture woven seamlessly into native landscape.',
    designApproach:
      'Low-slung roofline and deep verandas framing panoramic garden courts.',
    category: 'Residential',
    location: 'Gujarat, India',
    areaSqFt: 3600,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-retreat-cover',
      alt: 'The Luxury Retreat residence surrounded by greenery',
    },
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1400&q=85',
        publicId: 'demo-retreat-g1',
        caption: 'Shaded garden deck and architectural terrace',
      },
    ],
    videos: [],
    beforeImages: [],
    afterImages: [],
    specifications: {
      architecturalStyle: 'Resort-Inspired Residential',
      structuralSystem: 'Load-Bearing Stone & Concrete Roof',
      materialsUsed: ['Hand-Dressed Sandstone', 'Teakwood', 'Terrazzo'],
      floors: 1,
      durationMonths: 15,
      sustainabilityFeatures: ['Native drought-tolerant landscaping', 'Solar rooftop readiness'],
      clientSector: 'Weekend Estate',
    },
  },
  {
    _id: 'demo-veranda-landscape',
    isDemo: true,
    title: 'The Veranda Landscape Court',
    slug: 'veranda-landscape-court',
    shortDescription:
      'Sculpted outdoor living decks, stepped stone water channels, and native botanical courtyards.',
    fullDescription:
      'Integrating landscape architecture with exterior pavilion structure, this project transforms an underutilized estate perimeter into a sequence of tranquil outdoor rooms for dining, reflection, and evening gatherings.',
    architecturalConcept:
      'Landscape-first exterior architecture celebrating shadow, water, and native flora.',
    designApproach:
      'Permeable stone paving and layered canopy planting for microclimate cooling.',
    category: 'Exterior',
    location: 'Udaipur, Rajasthan',
    areaSqFt: 4100,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-landscape-cover',
      alt: 'The Veranda Landscape Court exterior patio and architecture',
    },
    galleryImages: [],
    videos: [],
    beforeImages: [],
    afterImages: [],
    specifications: {
      architecturalStyle: 'Landscape & Exterior Architecture',
      structuralSystem: 'Stone Retaining Walls & Timber Decking',
      materialsUsed: ['Dholpur Stone', 'Ipe Decking', 'Pebble Courts'],
      floors: 1,
      durationMonths: 4,
      sustainabilityFeatures: ['100% permeable hardscape drainage'],
      clientSector: 'Landscape Architecture',
    },
  },
  {
    _id: 'demo-bespoke-timber-loft',
    isDemo: true,
    title: 'The Bespoke Timber Loft',
    slug: 'bespoke-timber-loft',
    shortDescription:
      'Refined interior remodeling uniting arched millwork, custom kitchen stone joinery, and ambient architectural lighting.',
    fullDescription:
      'A complete interior transformation of an urban loft featuring custom fluted oak cabinetry, sculptural dining lighting, and seamless acoustic zoning between private suites and entertaining spaces.',
    architecturalConcept:
      'Warm architectural joinery paired with gallery-grade lighting.',
    designApproach:
      'Reconfigured circulation core centered around a custom stone dining island.',
    category: 'Interior',
    location: 'Mumbai, Maharashtra',
    areaSqFt: 2200,
    completionYear: 2026,
    projectStatus: 'completed',
    publicationStatus: 'published',
    isFeatured: false,
    coverImage: {
      url: 'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1600&q=85',
      publicId: 'demo-loft-cover',
      alt: 'The Bespoke Timber Loft luxury interior living space',
    },
    galleryImages: [],
    videos: [],
    beforeImages: [],
    afterImages: [],
    specifications: {
      architecturalStyle: 'Contemporary Luxury Interior',
      structuralSystem: 'Interior Remodeling',
      materialsUsed: ['Fluted Oak', 'Quartzite', 'Antique Brass'],
      floors: 1,
      durationMonths: 6,
      sustainabilityFeatures: ['Energy-efficient architectural LED dimming'],
      clientSector: 'Residential Remodeling',
    },
  },
];

export const getDemoProjectBySlug = (slug) =>
  DEMO_PROJECTS.find((item) => item.slug === String(slug || '').toLowerCase()) || null;
