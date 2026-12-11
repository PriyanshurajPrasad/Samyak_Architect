import { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { handleImageFallback, INLINE_SVG_FALLBACK } from '../../utils/mediaFallbacks';

export const ImageGallery = ({ images = [], title = 'Gallery' }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev + 1) % images.length);
      if (e.key === 'ArrowLeft') setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((item, idx) => (
          <button
            key={item.publicId || item.url || idx}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative aspect-[4/3] overflow-hidden border border-sand-beige/50 bg-ivory-white text-left focus:outline-none focus:ring-2 focus:ring-warm-brown"
          >
            <img
              src={item.url}
              alt={item.alt || item.caption || `${title} image ${idx + 1}`}
              loading="lazy"
              onError={handleImageFallback(INLINE_SVG_FALLBACK)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-end justify-between bg-charcoal/0 p-4 transition-colors duration-300 group-hover:bg-charcoal/35">
              <span className="text-xs text-pure-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {item.caption || ''}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pure-white/90 text-dark-brown opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {activeIndex !== null && images[activeIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/95 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-6 top-6 rounded-full border border-sand-beige/40 p-2.5 text-ivory-white transition hover:bg-warm-brown"
            >
              <X className="h-5 w-5" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + images.length) % images.length)}
                  aria-label="Previous image"
                  className="absolute left-4 rounded-full border border-sand-beige/40 bg-charcoal/60 p-3 text-ivory-white transition hover:bg-warm-brown sm:left-8"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-4 rounded-full border border-sand-beige/40 bg-charcoal/60 p-3 text-ivory-white transition hover:bg-warm-brown sm:right-8"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div className="max-h-[85vh] max-w-5xl text-center">
              <img
                src={images[activeIndex].url}
                alt={images[activeIndex].alt || `${title} preview`}
                onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                className="max-h-[78vh] w-auto max-w-full object-contain"
              />
              <p className="mt-3 text-xs tracking-refined text-sand-beige">
                {images[activeIndex].caption || `${activeIndex + 1} / ${images.length}`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const VideoPlayer = ({
  src,
  poster,
  title = 'Architectural Video',
  autoPlayMuted = false,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef(null);

  if (!src) return null;

  const handleVideoError = (e) => {
    // Suppress browser cache errors in development - they're known issues with Vite dev server
    // and don't occur in production
    const errorMessage = e.target.error?.message || '';
    const isCacheError = errorMessage.toLowerCase().includes('cache');
    if (!isCacheError) {
      console.error('Video loading error:', e.target.error);
    }
    setHasError(true);
  };

  if (hasError) {
    // Show poster image as fallback if video fails to load
    return (
      <div className={`overflow-hidden border border-sand-beige/60 bg-charcoal ${className}`}>
        <img
          src={poster}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden border border-sand-beige/60 bg-charcoal ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        title={title}
        controls={!autoPlayMuted}
        autoPlay={autoPlayMuted}
        muted={autoPlayMuted}
        loop={autoPlayMuted}
        playsInline
        preload="metadata"
        onError={handleVideoError}
        className="h-full w-full object-cover"
      />
    </div>
  );
};

export const BeforeAfterComparison = ({ beforeImages = [], afterImages = [] }) => {
  const [sliderPos, setSliderPos] = useState(50);

  if (!beforeImages.length && !afterImages.length) return null;

  const before = beforeImages[0];
  const after = afterImages[0];

  if (!before || !after) {
    const combined = [
      ...beforeImages.map((b) => ({ ...b, caption: b.caption || 'Before' })),
      ...afterImages.map((a) => ({ ...a, caption: a.caption || 'After' })),
    ];
    return <ImageGallery images={combined} title="Before & After" />;
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/9] w-full overflow-hidden border border-sand-beige bg-ivory-white select-none">
        <img
          src={after.url}
          alt={after.alt || 'After renovation'}
          onError={handleImageFallback(INLINE_SVG_FALLBACK)}
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          <img
            src={before.url}
            alt={before.alt || 'Before renovation'}
            onError={handleImageFallback(INLINE_SVG_FALLBACK)}
            className="h-full w-full object-cover"
          />
        </div>
        <div
          className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-pure-white shadow"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-sand-beige bg-dark-brown text-[10px] font-medium uppercase text-ivory-white">
            Drag
          </div>
        </div>
        <span className="absolute left-4 top-4 rounded-sm bg-charcoal/80 px-3 py-1 text-[11px] uppercase tracking-editorial text-ivory-white">
          Before
        </span>
        <span className="absolute right-4 top-4 rounded-sm bg-dark-brown/90 px-3 py-1 text-[11px] uppercase tracking-editorial text-ivory-white">
          After
        </span>
        <input
          type="range"
          min={5}
          max={95}
          value={sliderPos}
          onChange={(e) => setSliderPos(Number(e.target.value))}
          aria-label="Before and after comparison slider"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
};
