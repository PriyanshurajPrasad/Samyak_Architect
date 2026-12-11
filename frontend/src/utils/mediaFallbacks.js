/**
 * Curated architectural photography URLs & inline SVG fallback so no broken image icon ever appears.
 */
export const ARCHITECTURAL_MEDIA = {
  heroVideo: '/videos/hero-architecture.mp4',
  aboutHeroVideo: '/videos/about-hero.mp4',
  servicesHeroVideo: '/videos/services-hero.mp4',
  portfolioHeroVideo: '/videos/portfolio-hero.mp4',
  clientPerspectivesHeroVideo: '/videos/client-perspectives-hero.mp4',
  journalHeroVideo: '/videos/journal-hero.mp4',
  contactHeroVideo: '/videos/contact-hero.mp4',
  // Service-specific videos
  serviceLandscapeArchitecture: '/videos/service-landscape-architecture.mp4',
  heroImage:
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=85',
  heroVideoPoster:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1920&q=85',
  aboutStudio:
    'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80',
  aboutAtelier:
    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1400&q=80',
  fallbackProject:
    'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
  fallbackService:
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
  fallbackBlog:
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
};

export const INLINE_SVG_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#F5F0E8"/>
      <rect x="40" y="40" width="720" height="520" fill="none" stroke="#D8C5AF" stroke-width="2"/>
      <path d="M220 420 L400 210 L580 420 Z" fill="none" stroke="#A67C52" stroke-width="2"/>
      <line x1="280" y1="420" x2="280" y2="330" stroke="#593D2B" stroke-width="2"/>
      <line x1="520" y1="420" x2="520" y2="330" stroke="#593D2B" stroke-width="2"/>
      <text x="400" y="475" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#593D2B" letter-spacing="4">ARCHITECTURAL STUDIO</text>
    </svg>`
  );

export const handleImageFallback = (fallbackUrl = INLINE_SVG_FALLBACK) => (e) => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'final') return;
  if (img.dataset.fallbackApplied === 'primary' || !fallbackUrl || img.src === fallbackUrl) {
    img.dataset.fallbackApplied = 'final';
    img.src = INLINE_SVG_FALLBACK;
    return;
  }
  img.dataset.fallbackApplied = 'primary';
  img.src = fallbackUrl;
};
