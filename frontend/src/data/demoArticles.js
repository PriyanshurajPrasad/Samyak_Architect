/**
 * Development / Illustrative Architecture Journal Dataset
 *
 * Fictional sample editorial articles used ONLY in development/preview when MongoDB
 * has zero published articles and VITE_ENABLE_DEMO_ARTICLES !== 'false'.
 * Always labeled clearly as Sample / Demo Content and never auto-persisted to MongoDB.
 */
export const ENABLE_DEMO_ARTICLES =
  import.meta.env?.VITE_ENABLE_DEMO_ARTICLES !== 'false';

export const JOURNAL_CATEGORIES = [
  'Architecture & Design',
  'Interior Inspiration',
  'Design Trends',
  'Planning & Guides',
  'Landscape & Outdoor',
  'Renovation Stories',
];

export const JOURNAL_FILTER_TABS = [
  { label: 'All Articles', value: '' },
  { label: 'Architecture', value: 'Architecture & Design' },
  { label: 'Interior Design', value: 'Interior Inspiration' },
  { label: 'Trends', value: 'Design Trends' },
  { label: 'Guides', value: 'Planning & Guides' },
  { label: 'Landscape', value: 'Landscape & Outdoor' },
  { label: 'Renovation', value: 'Renovation Stories' },
];

export const DEMO_ARTICLES = [
  {
    _id: 'demo-art-01',
    isDemo: true,
    isFeatured: true,
    title: 'The Art of Modern Architecture',
    slug: 'the-art-of-modern-architecture',
    category: 'Architecture & Design',
    shortDescription:
      'Discover how simplicity, proportions, materials, and natural light influence modern architectural spaces.',
    readingTimeMinutes: 6,
    publishedAt: '2026-10-08T09:00:00.000Z',
    updatedAt: '2026-10-14T11:30:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Architecture & Spatial Research (Sample)',
    },
    tags: ['Modern Architecture', 'Proportion', 'Natural Light', 'Materiality'],
    featuredImage: {
      url: '/images/journal-art-of-modern-architecture.jpg',
      alt: 'Modern stone and timber architectural entrance illuminated by warm step lighting',
      caption: 'Clarity of structural form paired with warm stone and glass thresholds.',
    },
    inlineImages: [
      {
        afterHeading: 'Honest Materiality and Tactile Restraint',
        url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=85',
        alt: 'Architectural courtyard terrace with timber soffits and clean structural columns',
        caption: 'Figure 01 — Structural rhythm framing views toward planted outdoor courts.',
      },
    ],
    seo: {
      metaTitle: 'The Art of Modern Architecture | Architecture Journal',
      metaDescription:
        'Discover how simplicity, proportions, materials, and natural light influence modern architectural spaces.',
      keywords: ['modern architecture', 'architectural proportion', 'natural daylight design'],
    },
    content: `## Form Guided by Purpose and Proportion

Modern architecture begins with restraint. Rather than layering decorative ornament onto a facade, contemporary spatial design asks how every wall, column, cantilever, and courtyard earns its presence. When proportion is calibrated to the human scale, even a generous double-height volume feels calm and grounded.

Across residential and commercial commissions, clarity of circulation establishes immediate composure. Sightlines draw the eye from an arrival threshold straight toward a framed garden court or sunlit staircase, letting the building explain itself naturally as you move through it.

> "True architectural quietness arrives when structure, daylight, and utility merge without visual noise."

## Honest Materiality and Tactile Restraint

Materials age most gracefully when allowed to speak in their authentic character. Warm teakwood millwork, hand-finished lime plaster, natural travertine, and muted architectural concrete create depth through texture rather than loud contrast.

- Limit the primary exterior palette to two or three enduring materials so elevations remain unified.
- Express structural junctions cleanly—where timber meets plaster or recessed steel frames glass.
- Test material samples in direct morning and late-afternoon light before final specification.

## Choreographing Light and Shadow

Daylight is not a static utility; it shifts hour by hour across floors and walls. Deep roof overhangs filter harsh midday sun while welcoming soft indirect bounce into living zones, creating gentle gradients of shadow that animate minimalist rooms throughout the day.

1. Orient primary living pavilions to capture steady diffused light while shielding west-facing facades.
2. Pair high clerestory openings with shaded verandas to encourage passive cross-ventilation.
3. Align interior glazing with courtyard water or greenery so daylight enters softened by foliage.`,
  },
  {
    _id: 'demo-art-02',
    isDemo: true,
    isFeatured: false,
    title: 'Creating Timeless Interior Spaces',
    slug: 'creating-timeless-interior-spaces',
    category: 'Interior Inspiration',
    shortDescription:
      'Explore the principles behind elegant interiors that balance comfort, functionality, and timeless aesthetics.',
    readingTimeMinutes: 5,
    publishedAt: '2026-10-16T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Interior Design Practice (Sample)',
    },
    tags: ['Timeless Interiors', 'Warm Minimalism', 'Custom Joinery', 'Lighting'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
      alt: 'Timeless minimalist living room with warm earth palette and tailored upholstery',
      caption: 'Balanced proportions and tactile upholstery anchored in a warm neutral envelope.',
    },
    inlineImages: [
      {
        afterHeading: 'The Discipline of Layered Lighting',
        url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
        alt: 'Contemporary kitchen and dining interior with warm indirect lighting',
        caption: 'Figure 01 — Subtle cove and task lighting sculpting natural stone surfaces.',
      },
    ],
    seo: {
      metaTitle: 'Creating Timeless Interior Spaces | Architecture Journal',
      metaDescription:
        'Explore the principles behind elegant interiors that balance comfort, functionality, and timeless aesthetics.',
      keywords: ['timeless interior design', 'warm neutral interiors', 'layered lighting'],
    },
    content: `## Designing Beyond Short-Lived Trends

Timeless interiors prioritize spatial calm over seasonal novelty. When foundational architecture—ceiling heights, door proportions, built-in cabinetry, and flooring transitions—is thoughtfully resolved first, furnishings and artwork sit effortlessly within the room.

A restrained palette anchored in warm ivory plaster, natural timber, and brushed bronze hardware adapts seamlessly across decades while preserving an atmosphere of quiet sophistication.

> "Comfort in luxury interiors is felt first in proportion, acoustics, and natural tactility—long before a single accent piece is noticed."

## Functional Zoning for Everyday Rituals

Beautiful rooms must also support how households actually live. Clear pathways around dining tables, concealed storage integrated into flush wall panelling, and acoustic softness through wool textiles make spaces feel restorative rather than staged.

- Keep 900mm–1100mm primary circulation clearances uninterrupted across open-plan living and dining zones.
- Integrate concealed millwork storage early during 2D layout planning rather than adding bulky freestanding cabinets later.
- Balance hard stone or timber floors with linen drapery, upholstered seating, and handwoven rugs.

## The Discipline of Layered Lighting

Lighting transforms an interior from daytime clarity to evening intimacy. Relying solely on uniform grid downlights flattens texture and creates glare; instead, combine concealed architectural coves, warm pin-spots over art or timber grain, and tactile bedside or reading lamps at lower eye level.

1. General ambient bounce lighting recessed within architectural pelmets.
2. Focused task lighting along kitchen counters, vanities, and study desks.
3. Warm 2700K accent pools highlighting stone, artwork, and evening dining tables.`,
  },
  {
    _id: 'demo-art-03',
    isDemo: true,
    isFeatured: false,
    title: 'Understanding 2D Floor Plans',
    slug: 'understanding-2d-floor-plans',
    category: 'Planning & Guides',
    shortDescription:
      'Learn how thoughtful floor planning improves movement, functionality, and space utilization.',
    readingTimeMinutes: 7,
    publishedAt: '2026-10-22T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Architectural Planning Guide (Sample)',
    },
    tags: ['2D Floor Plans', 'Space Planning', 'Zoning', 'Residential Guide'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=85',
      alt: 'Architect reviewing dimensioned 2D floor plan blueprints on a drafting desk',
      caption: 'Precise 2D drafting aligns structural grids, furnishings, and movement.',
    },
    seo: {
      metaTitle: 'Understanding 2D Floor Plans | Planning Guide',
      metaDescription:
        'Learn how thoughtful floor planning improves movement, functionality, and space utilization.',
      keywords: ['2D floor plan guide', 'architectural zoning', 'spatial layout efficiency'],
    },
    content: `## Reading Beyond Room Dimensions

When reviewing a 2D floor plan, square footage alone never reveals how generous a room will feel. Two bedrooms measuring the same area can perform completely differently depending on door swing placement, wardrobe alignment, window sill positioning, and unobstructed furniture clearance.

Every line on a 2D architectural plan represents a spatial decision: structural column bays, wall thicknesses, plumbing shafts, daylight apertures, and sightlines connecting one threshold to the next.

## Public, Semi-Private, and Private Zoning

Well-organized homes separate energetic gathering spaces from quiet sleeping quarters without relying on dark, narrow corridors. Staircases, courtyards, or double-height foyers act as natural hinges between zones.

- **Public Threshold**: Entry foyer, formal living room, powder room, and verandah facing the street or garden court.
- **Interactive Core**: Kitchen, family dining, and utility zones positioned for direct servicing and daylight.
- **Private Sanctuary**: Bedrooms, dressing alcoves, and bathrooms buffered acoustically from main entertaining rooms.

> "Every wasted corridor meter reclaimed into usable living space elevates both spatial proportion and construction economy."

## Checking Furniture Scale and Natural Flow

Before finalizing any 2D floor plan, always verify real-scale furniture blocks alongside electrical and plumbing coordination. Ensuring kitchen triangle clearances, dining chair pull-out space, and unobstructed window openings prevents costly site modifications once masonry begins.

1. Trace daily routines—entering with groceries, morning breakfast light, and evening hosting—across the plan.
2. Confirm door swings never clash with wardrobes, switches, or adjacent room doors.
3. Verify wet areas (kitchens and baths) align cleanly across upper and lower floors for efficient plumbing routing.`,
  },
  {
    _id: 'demo-art-04',
    isDemo: true,
    isFeatured: false,
    title: 'The Beauty of Modern Villa Elevations',
    slug: 'the-beauty-of-modern-villa-elevations',
    category: 'Design Trends',
    shortDescription:
      'Explore modern exterior design approaches, facade materials, and architectural proportions.',
    readingTimeMinutes: 6,
    publishedAt: '2026-10-29T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Exterior Visualization (Sample)',
    },
    tags: ['3D Elevation', 'Modern Villa', 'Facade Design', 'Exterior Architecture'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85',
      alt: 'Modern architectural villa exterior elevation with cantilevered volume and warm soffits',
      caption: 'Cantilevered floor plates and deep wooden soffits anchor contemporary facades.',
    },
    seo: {
      metaTitle: 'The Beauty of Modern Villa Elevations | Design Trends',
      metaDescription:
        'Explore modern exterior design approaches, facade materials, and architectural proportions.',
      keywords: ['villa elevation design', '3D exterior architecture', 'modern house facade'],
    },
    content: `## Volumetric Composition Over Applied Ornament

Great exterior elevations are sculpted directly from three-dimensional massing rather than painted-on surface trims. Crisp cantilevered balconies, recessed double-height entry portals, and floating slab edges cast natural shadows that give a residence depth from every street angle.

Balancing solid stone masonry planes against airy slatted louvers and recessed glazing creates intrigue without visual clutter.

## Cladding Materials Built for Climate

In warm sun-drenched climates, facade longevity depends on selecting authentic materials that weather cleanly through monsoon rain and summer heat.

- **Textured Lime Plaster**: Breathable matte mineral finish that softens harsh glare across expansive wall planes.
- **Natural Stone Cladding**: Honed travertine, basalt, or sandstone anchoring ground-floor plinths and entry portals.
- **Architectural Screens & Louvers**: Perforated metal or treated timber brise-soleil filtering direct sun while preserving privacy.

> "An elevation earns enduring presence when evening lighting grazes honest stone and soffit grain—never needing excessive facade complexity."

## Integrating Landscape and Dusk Lighting

A residence elevation never stops at the exterior wall; boundary planters, stepped arrival plinths, and warm architectural grazing along soffits knit the house into its garden setting at twilight.

1. Keep facade colors cohesive within two to three calm earth tones so architectural massing remains unmistakable.
2. Conceal exterior downlights and planter uplights within architectural reveals to avoid visible fixtures.
3. Study 3D sun-path views across morning and sunset before committing to balcony overhangs.`,
  },
  {
    _id: 'demo-art-05',
    isDemo: true,
    isFeatured: false,
    title: 'Bringing Nature Into Architecture',
    slug: 'bringing-nature-into-architecture',
    category: 'Landscape & Outdoor',
    shortDescription:
      'Discover how landscape design and natural elements can create a stronger connection between buildings and outdoor spaces.',
    readingTimeMinutes: 5,
    publishedAt: '2026-11-05T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Landscape Architecture Studio (Sample)',
    },
    tags: ['Landscape Architecture', 'Biophilic Design', 'Courtyards', 'Outdoor Living'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=85',
      alt: 'Contemporary villa surrounded by sculpted greenery, pool terrace, and open lawn',
      caption: 'Blurring living thresholds through stepped terraces, native greenery, and water.',
    },
    seo: {
      metaTitle: 'Bringing Nature Into Architecture | Landscape & Outdoor',
      metaDescription:
        'Discover how landscape design and natural elements create a stronger connection between buildings and outdoor spaces.',
      keywords: ['landscape architecture', 'courtyard homes', 'indoor outdoor living'],
    },
    content: `## Dissolving the Boundary Between Indoors and Outdoors

When architecture and landscape are conceived together from day one, outdoor gardens stop behaving as leftover perimeter setbacks and become vital living rooms. Covered verandahs, shaded pergolas, and courtyard planters extend daily living gently into the breeze.

Framing a mature specimen tree at the end of an interior corridor or placing a quiet reflecting court beside a dining pavilion anchors the building firmly within nature.

## Passive Microclimate Through Planting and Water

Thoughtful landscape architecture actively cools buildings before air-conditioning is ever switched on.

- Position deciduous shade trees along south and west edges to filter peak afternoon solar gain.
- Use permeable stone pavers and planted groundcovers instead of uninterrupted concrete hardscape to curb reflected heat.
- Introduce subtle water courts along prevailing wind paths for natural evaporative cooling.

> "Nature inside architecture is most transformative when foliage softens masonry edges and breezes move unhindered through shaded courts."

## Selecting Resilient Native Plantings

Native species thrive effortlessly with lower water consumption while evolving gracefully across seasons—offering year-round visual richness from subtle blossoms to architectural leaf silhouettes.

1. Layer canopy trees, mid-height screening shrubs, and textural groundcovers for privacy and depth.
2. Integrate gentle path bollards and concealed tree uplights to extend garden serenity safely into evening hours.`,
  },
  {
    _id: 'demo-art-06',
    isDemo: true,
    isFeatured: false,
    title: 'Small Spaces, Thoughtful Design',
    slug: 'small-spaces-thoughtful-design',
    category: 'Interior Inspiration',
    shortDescription:
      'Learn practical approaches to creating functional and visually appealing compact interiors.',
    readingTimeMinutes: 4,
    publishedAt: '2026-11-12T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Interior Architecture Note (Sample)',
    },
    tags: ['Compact Interiors', 'Space Optimization', 'Minimalism', 'Apartment Design'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=85',
      alt: 'Thoughtfully proportioned compact living space bathed in soft natural light',
      caption: 'Light tones, continuous flooring, and slender furniture create effortless openness.',
    },
    seo: {
      metaTitle: 'Small Spaces, Thoughtful Design | Interior Inspiration',
      metaDescription:
        'Learn practical approaches to creating functional and visually appealing compact interiors.',
      keywords: ['compact interior design', 'small apartment planning', 'space optimization'],
    },
    content: `## Precision Makes Compact Rooms Feel Generous

Smaller urban apartments and compact residences reward architectural discipline more than any other typology. Every centimeter counts, yet thoughtful layout choices—continuous flooring planks, full-height doors without heavy architraves, and uncluttered sightlines—make modest footprints feel remarkably spacious.

Eliminating unnecessary partition walls lets natural light travel cleanly from a single balcony edge deep into kitchen and study alcoves.

## Smart Millwork and Visual Continuity

When cabinetry merges calmly into wall planes instead of jutting out in contrasting colors, eye lines remain long and relaxed.

- Match primary wall and full-height storage finishes in soft ivory or pale oak to reduce visual fragmentation.
- Favor leggy, breathable furniture silhouettes so light flows underneath seating and consoles.
- Deploy sliding fluted-glass or pocket partitions where acoustic privacy is needed occasionally without sacrificing openness.

> "Generosity in a compact home comes not from excess floor area, but from clear sightlines and calm organization."

1. Prioritize concealed vertical storage up to the ceiling line so floors stay airy and open.
2. Reflect natural window light softly with matte lime finishes and carefully placed mirrors opposite openings.`,
  },
  {
    _id: 'demo-art-07',
    isDemo: true,
    isFeatured: false,
    title: 'Transforming Existing Spaces Through Renovation',
    slug: 'transforming-existing-spaces-through-renovation',
    category: 'Renovation Stories',
    shortDescription:
      'Explore how renovation concepts can improve functionality, aesthetics, and the experience of existing spaces.',
    readingTimeMinutes: 6,
    publishedAt: '2026-11-20T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Adaptive Remodeling Practice (Sample)',
    },
    tags: ['Renovation', 'Home Remodeling', 'Adaptive Reuse', 'Spatial Upgrade'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1600&q=85',
      alt: 'Renovated open living space with warm timber ceilings and upgraded modern glazing',
      caption: 'Opening partitioned interiors restores daylight and modern spatial proportion.',
    },
    seo: {
      metaTitle: 'Transforming Existing Spaces Through Renovation | Renovation Stories',
      metaDescription:
        'Explore how renovation concepts improve functionality, aesthetics, and the experience of existing spaces.',
      keywords: ['home renovation concepts', 'architectural remodeling', 'interior transformation'],
    },
    content: `## Unlocking Hidden Potential Within Existing Bones

Many older homes suffer not from poor structural frames, but from fragmented layouts—small compartmentalized rooms, dark interior corridors, and undersized window apertures designed around past habits. Thoughtful remodeling reimagines circulation while respecting structural columns and load-bearing lines.

Before touching a single finish, an architectural condition study identifies which partitions can open cleanly to invite natural daylight deeper into the plan.

## Key Spatial Interventions That Transform Older Buildings

Strategic structural openings deliver far greater impact than superficial cosmetic re-tiling alone.

- Replace non-structural dining-kitchen partitions with clear spans or glazed breakfast islands to double perceived depth.
- Upgrade window proportions and threshold frames to connect living rooms cleanly onto balconies or side gardens.
- Modernize concealed electrical conduits, architectural lighting, and waterproofing alongside finish renewal.

> "Great renovation honors the strength of what already stands while rewriting how light, air, and daily life flow through it."

1. Audit structural drawings and core utility risers before sketching layout changes.
2. Refresh exterior elevations with restrained plaster, timber louvers, and coordinated illumination so the home feels renewed inside and out.`,
  },
  {
    _id: 'demo-art-08',
    isDemo: true,
    isFeatured: false,
    title: 'The Role of Natural Light in Architecture',
    slug: 'the-role-of-natural-light-in-architecture',
    category: 'Architecture & Design',
    shortDescription:
      'Understand how daylight, orientation, openings, and spatial planning influence architectural experiences.',
    readingTimeMinutes: 5,
    publishedAt: '2026-11-28T09:00:00.000Z',
    author: {
      name: 'Studio Editorial Desk',
      role: 'Daylight & Climate Research (Sample)',
    },
    tags: ['Natural Light', 'Daylighting', 'Passive Design', 'Architecture'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1600&q=85',
      alt: 'Sunlit architectural atrium and living hall illuminated by natural skylights and floor-to-ceiling glass',
      caption: 'Filtered daylight washes across natural plaster walls throughout the day.',
    },
    seo: {
      metaTitle: 'The Role of Natural Light in Architecture | Architecture Journal',
      metaDescription:
        'Understand how daylight, orientation, openings, and spatial planning influence architectural experiences.',
      keywords: ['natural light architecture', 'daylighting strategy', 'architectural orientation'],
    },
    content: `## Architecture Revealed Through Daylight

Architecture cannot be separated from the light that falls across its surfaces. Sunlight registers time, temperature, and texture—revealing subtle grain in travertine, warming honey-toned teak, and drawing crisp geometric shadows along quiet staircases.

Designing for daylight begins long before window frames are selected; it starts with building orientation, room depth ratios, and sectional volume studies.

## Orientation, Skylights, and Indirect Glow

Direct glare is uncomfortable, whereas soft reflected light creates calm serenity. Bouncing sunlight off exterior garden walls, light wells, or ceiling reveals fills deep interior zones evenly without overheating.

- Capture steady north-side light for workspaces, studios, and reading corners requiring low-glare clarity.
- Shield south and west openings with deep overhangs, pergolas, or operable timber screens.
- Use narrow stairwell skylights to pull vertical daylight gently down into the core of multi-level residences.

> "Light gives form its emotional cadence—turning quiet walls into living canvases from dawn to twilight."

1. Model seasonal sun angles at summer and winter solstices during early massing studies.
2. Position openings on two adjacent or opposite walls whenever possible to equalize room brightness and enable cross-ventilation.`,
  },
];

export const getDemoArticleBySlug = (slug) =>
  DEMO_ARTICLES.find((item) => item.slug === String(slug || '').toLowerCase()) || null;
