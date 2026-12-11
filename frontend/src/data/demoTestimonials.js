/**
 * Development / Sample Client Testimonials Fallback
 *
 * Fictional sample records for development and visual showcase only.
 * Used ONLY when the backend returns zero approved testimonials and
 * VITE_ENABLE_DEMO_TESTIMONIALS !== 'false'.
 * Never automatically persisted to MongoDB and always labeled as Sample / Demo content.
 */
export const ENABLE_DEMO_TESTIMONIALS =
  import.meta.env?.VITE_ENABLE_DEMO_TESTIMONIALS !== 'false';

export const TESTIMONIAL_FILTER_OPTIONS = [
  'All Reviews',
  'Residential',
  'Commercial',
  'Interior',
  'Exterior',
  'Landscape',
];

export const DEMO_TESTIMONIALS = [
  {
    _id: 'demo-testimonial-01',
    isDemo: true,
    isFeatured: true,
    clientName: 'Aarav Mehta',
    clientDesignation: 'Residential Architecture • Ahmedabad, Gujarat',
    projectTitle: 'Modern Luxury Villa',
    projectCategory: 'Residential Architecture',
    filterGroup: 'Residential',
    location: 'Ahmedabad, Gujarat',
    rating: 5,
    createdAt: '2026-10-12T00:00:00.000Z',
    projectImageUrl: '/images/featured-modern-luxury-villa.jpg',
    relatedProject: {
      title: 'Modern Luxury Villa',
      slug: 'modern-courtyard-residence',
      category: 'Residential Architecture',
    },
    content:
      'Working with this design studio was a wonderful experience. The architectural planning, attention to detail, and overall design vision made our dream home concept come together beautifully.',
  },
  {
    _id: 'demo-testimonial-02',
    isDemo: true,
    isFeatured: false,
    clientName: 'Ananya Shah',
    clientDesignation: 'Interior Designing • Vadodara, Gujarat',
    projectTitle: 'Elegant Contemporary Interiors',
    projectCategory: 'Interior Designing',
    filterGroup: 'Interior',
    location: 'Vadodara, Gujarat',
    rating: 5,
    createdAt: '2026-10-20T00:00:00.000Z',
    projectImageUrl:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
    relatedProject: {
      title: 'Elegant Contemporary Interiors',
      slug: 'minimalist-living-space',
      category: 'Interior Designing',
    },
    content:
      'I absolutely loved the thoughtful interior concepts and beautiful space planning. Every element felt carefully considered, creating a sophisticated and comfortable living environment.',
  },
  {
    _id: 'demo-testimonial-03',
    isDemo: true,
    isFeatured: false,
    clientName: 'Rohan Patel',
    clientDesignation: 'Commercial Architecture • Surat, Gujarat',
    projectTitle: 'Modern Commercial Workspace',
    projectCategory: 'Commercial Architecture',
    filterGroup: 'Commercial',
    location: 'Surat, Gujarat',
    rating: 5,
    createdAt: '2026-10-28T00:00:00.000Z',
    projectImageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85',
    relatedProject: {
      title: 'Modern Commercial Workspace',
      slug: 'urban-workspace',
      category: 'Commercial Architecture',
    },
    content:
      'The workspace design concept was modern, professional, and functional. The overall presentation demonstrated a great understanding of how design can improve everyday working environments.',
  },
  {
    _id: 'demo-testimonial-04',
    isDemo: true,
    isFeatured: false,
    clientName: 'Kavya Desai',
    clientDesignation: 'Interior Designing • Anand, Gujarat',
    projectTitle: 'Minimalist Residential Interiors',
    projectCategory: 'Interior Designing',
    filterGroup: 'Interior',
    location: 'Anand, Gujarat',
    rating: 5,
    createdAt: '2026-11-04T00:00:00.000Z',
    projectImageUrl:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
    relatedProject: {
      title: 'Minimalist Residential Interiors',
      slug: 'bespoke-timber-loft',
      category: 'Interior Designing',
    },
    content:
      'The minimalist design approach and beautiful material combinations made the concept feel timeless. I particularly appreciated the balance between aesthetics and functionality.',
  },
  {
    _id: 'demo-testimonial-05',
    isDemo: true,
    isFeatured: false,
    clientName: 'Dev Malhotra',
    clientDesignation: '3D Elevation Design • Ahmedabad, Gujarat',
    projectTitle: 'Contemporary Villa Elevation',
    projectCategory: '3D Elevation Design',
    filterGroup: 'Exterior',
    location: 'Ahmedabad, Gujarat',
    rating: 5,
    createdAt: '2026-11-11T00:00:00.000Z',
    projectImageUrl:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=85',
    relatedProject: {
      title: 'Contemporary Villa Elevation',
      slug: 'modern-exterior',
      category: '3D Elevation Design',
    },
    content:
      'The exterior visualization was impressive. The proposed elevation brought together modern architectural elements and a sophisticated overall appearance.',
  },
  {
    _id: 'demo-testimonial-06',
    isDemo: true,
    isFeatured: false,
    clientName: 'Ishita Trivedi',
    clientDesignation: 'Landscape Architecture • Gandhinagar, Gujarat',
    projectTitle: 'Landscape Garden Concept',
    projectCategory: 'Landscape Architecture',
    filterGroup: 'Landscape',
    location: 'Gandhinagar, Gujarat',
    rating: 5,
    createdAt: '2026-11-19T00:00:00.000Z',
    projectImageUrl:
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1400&q=85',
    relatedProject: {
      title: 'Landscape Garden Concept',
      slug: 'veranda-landscape-court',
      category: 'Landscape Architecture',
    },
    content:
      'The landscape concept beautifully combines outdoor aesthetics and practical space planning. The overall design feels peaceful, balanced, and thoughtfully organized.',
  },
  {
    _id: 'demo-testimonial-07',
    isDemo: true,
    isFeatured: false,
    clientName: 'Kunal Joshi',
    clientDesignation: 'Renovation & Remodeling • Rajkot, Gujarat',
    projectTitle: 'Modern Home Transformation',
    projectCategory: 'Renovation & Remodeling',
    filterGroup: 'Interior',
    location: 'Rajkot, Gujarat',
    rating: 5,
    createdAt: '2026-11-26T00:00:00.000Z',
    projectImageUrl:
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=85',
    relatedProject: {
      title: 'Modern Home Transformation',
      slug: 'contemporary-villa',
      category: 'Renovation & Remodeling',
    },
    content:
      'The renovation concept offered a fresh perspective on transforming an existing space. The design presentation was clean, modern, and thoughtfully planned.',
  },
  {
    _id: 'demo-testimonial-08',
    isDemo: true,
    isFeatured: false,
    clientName: 'Nisha Kapoor',
    clientDesignation: '2D Floor Plans • Vadodara, Gujarat',
    projectTitle: 'Luxury Residential Floor Plan',
    projectCategory: '2D Floor Plans',
    filterGroup: 'Residential',
    location: 'Vadodara, Gujarat',
    rating: 5,
    createdAt: '2026-12-02T00:00:00.000Z',
    projectImageUrl: '/images/testimonial-luxury-floor-plan.jpg',
    relatedProject: {
      title: 'Luxury Residential Floor Plan',
      slug: 'luxury-retreat',
      category: '2D Floor Plans',
    },
    content:
      'The floor plan concept was well organized and made excellent use of the available space. The layout was easy to understand and professionally presented.',
  },
];
