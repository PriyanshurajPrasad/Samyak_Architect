import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext';
import BrandLogo from '../common/BrandLogo';

const NAV_LINKS = [
  { label: 'Home', to: '/', matchPrefixes: ['/'] },
  { label: 'About', to: '/about', matchPrefixes: ['/about'] },
  { label: 'Services', to: '/services', matchPrefixes: ['/services'] },
  { label: 'Portfolio', to: '/portfolio', matchPrefixes: ['/portfolio', '/projects'] },
  {
    label: 'Client Stories',
    to: '/testimonials',
    matchPrefixes: ['/testimonials', '/client-perspectives'],
  },
  { label: 'Journal', to: '/journal', matchPrefixes: ['/journal', '/blogs'] },
  { label: 'Contact', to: '/contact', matchPrefixes: ['/contact'] },
];

const isPathMatch = (pathname, item) => {
  if (item.to === '/') return pathname === '/';
  return item.matchPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
};

export const Navbar = ({ hasHero = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1200 : false
  );

  const headerRef = useRef(null);
  const containerRef = useRef(null);
  const measureBrandRef = useRef(null);
  const measureNavRef = useRef(null);
  const measureCtaRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const prevOpenRef = useRef(false);

  const { settings } = useSettings();
  const location = useLocation();

  const companyName = settings?.companyName || 'SAMYAK';
  const logoUrl = settings?.logoUrl || settings?.logo?.url;

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);

  // Measure real available horizontal space so desktop-to-mobile switches dynamically before crowding
  const evaluateSpace = useCallback(() => {
    const container = containerRef.current;
    const brandEl = measureBrandRef.current;
    const navEl = measureNavRef.current;
    const ctaEl = measureCtaRef.current;
    if (!container || !brandEl || !navEl || !ctaEl) return;

    const style = window.getComputedStyle(container);
    const padLeft = parseFloat(style.paddingLeft) || 0;
    const padRight = parseFloat(style.paddingRight) || 0;
    const availableWidth = container.clientWidth - padLeft - padRight;

    const brandW = brandEl.getBoundingClientRect().width;
    const navW = navEl.getBoundingClientRect().width;
    const ctaW = ctaEl.getBoundingClientRect().width;

    // Require minimum 96px combined breathing separation across both outer gaps
    const minTotalClearance = 96;
    const symmetricSideNeeded = Math.max(brandW, ctaW) * 2;
    const requiredSymmetricWidth = symmetricSideNeeded + navW + minTotalClearance;
    const requiredFlexWidth = brandW + navW + ctaW + minTotalClearance;

    const shouldCollapse =
      availableWidth < Math.min(requiredSymmetricWidth, requiredFlexWidth + 32) ||
      window.innerWidth < 1024;

    setIsCompact(shouldCollapse);
  }, []);

  useLayoutEffect(() => {
    evaluateSpace();

    const container = containerRef.current;
    if (!container) return undefined;

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => evaluateSpace());
      ro.observe(container);
    }
    window.addEventListener('resize', evaluateSpace, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(evaluateSpace).catch(() => {});
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', evaluateSpace);
    };
  }, [evaluateSpace, companyName, logoUrl]);

  // Close mobile menu cleanly whenever layout switches back to desktop
  useEffect(() => {
    if (!isCompact && mobileOpen) {
      setMobileOpen(false);
    }
  }, [isCompact, mobileOpen]);

  // Always close drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Track vertical scroll for transparent-to-ivory hero transition
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock background scrolling when drawer is open and restore cleanly on close/unmount
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // Close on Escape and return keyboard focus to the toggle button
  useEffect(() => {
    if (!mobileOpen) {
      if (prevOpenRef.current) {
        toggleBtnRef.current?.focus();
      }
      prevOpenRef.current = false;
      return undefined;
    }

    prevOpenRef.current = true;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, closeMenu]);

  // Close drawer when clicking or tapping outside header
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onOutsidePointer = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', onOutsidePointer);
    document.addEventListener('touchstart', onOutsidePointer, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onOutsidePointer);
      document.removeEventListener('touchstart', onOutsidePointer);
    };
  }, [mobileOpen, closeMenu]);

  const isTransparent = hasHero && !scrolled && !mobileOpen;

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 w-full transition-colors duration-300 ${
          isTransparent
            ? 'bg-charcoal/30 text-ivory-white'
            : 'border-b border-sand-beige/65 bg-ivory-white text-charcoal'
        }`}
      >
        <div
          ref={containerRef}
          className={`relative mx-auto flex h-20 w-full max-w-[1520px] items-center justify-between gap-4 px-[clamp(16px,4vw,80px)] ${
            !isCompact
              ? 'grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] gap-8'
              : ''
          }`}
        >
          {/* Invisible single-row width probe so ResizeObserver detects real spacing thresholds */}
          <div
            aria-hidden="true"
            className="pointer-events-none invisible fixed -top-[9999px] left-0 flex items-center whitespace-nowrap"
          >
            <div ref={measureBrandRef} className="inline-flex items-center">
              <BrandLogo
                variant={isTransparent ? 'white' : 'primary'}
                size="md"
                logoUrl={logoUrl}
                alt={companyName}
              />
            </div>
            <div ref={measureNavRef} className="inline-flex items-center gap-6 2xl:gap-8">
              {NAV_LINKS.map((item) => (
                <span
                  key={item.to}
                  className="py-1.5 text-[11.5px] font-medium uppercase tracking-[0.15em] 2xl:text-xs 2xl:tracking-[0.16em]"
                >
                  {item.label}
                </span>
              ))}
            </div>
            <div ref={measureCtaRef} className="inline-flex items-center">
              <span className="px-6 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] 2xl:px-7 2xl:text-xs">
                Book Consultation
              </span>
            </div>
          </div>

          {/* LEFT SECTION: Brand Identity */}
          <div className="flex min-w-0 shrink-0 items-center justify-self-start">
            <Link
              to="/"
              onClick={closeMenu}
              aria-label={`${companyName} Home`}
              className="inline-flex min-w-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown focus-visible:ring-offset-2"
            >
              <BrandLogo
                variant={isTransparent ? 'white' : 'primary'}
                size="md"
                logoUrl={logoUrl}
                alt={companyName}
              />
            </Link>
          </div>

          {/* CENTER SECTION: Desktop Navigation */}
          {!isCompact && (
            <nav
              className="flex items-center justify-center gap-6 whitespace-nowrap 2xl:gap-8"
              aria-label="Primary Navigation"
            >
              {NAV_LINKS.map((item) => {
                const active = isPathMatch(location.pathname, item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative cursor-pointer py-1.5 text-[11.5px] font-medium uppercase tracking-[0.15em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown focus-visible:ring-offset-4 active:opacity-80 2xl:text-xs 2xl:tracking-[0.16em] ${
                      isTransparent
                        ? active
                          ? 'text-sand-beige'
                          : 'text-ivory-white/90 hover:text-sand-beige'
                        : active
                        ? 'text-dark-brown'
                        : 'text-charcoal/80 hover:text-warm-brown'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 right-0 h-[1.5px] origin-left transition-transform duration-200 ${
                        active ? 'scale-x-100' : 'scale-x-0'
                      } ${isTransparent ? 'bg-sand-beige' : 'bg-dark-brown'}`}
                    />
                  </Link>
                );
              })}
            </nav>
          )}

          {/* RIGHT SECTION: Book Consultation CTA */}
          {!isCompact && (
            <div className="flex shrink-0 items-center justify-self-end">
              <Link
                to="/booking"
                className={`cursor-pointer whitespace-nowrap rounded-sm px-6 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown focus-visible:ring-offset-2 active:scale-[0.98] 2xl:px-7 2xl:text-xs ${
                  isTransparent
                    ? 'border border-ivory-white/75 bg-ivory-white/10 text-ivory-white hover:border-ivory-white hover:bg-ivory-white hover:text-dark-brown'
                    : 'border border-dark-brown bg-dark-brown text-ivory-white hover:border-warm-brown hover:bg-warm-brown'
                }`}
              >
                Book Consultation
              </Link>
            </div>
          )}

          {/* COMPACT / MOBILE MENU TRIGGER */}
          {isCompact && (
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm p-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown active:scale-95 ${
                isTransparent
                  ? 'text-ivory-white hover:text-sand-beige'
                  : 'text-dark-brown hover:text-warm-brown'
              }`}
            >
              {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          )}
        </div>

        {/* MOBILE / TABLET DRAWER */}
        <AnimatePresence>
          {isCompact && mobileOpen && (
            <motion.div
              id="mobile-navigation-drawer"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-sand-beige/70 bg-ivory-white text-charcoal shadow-subtle"
            >
              <nav
                className="mx-auto flex max-w-[1520px] flex-col px-[clamp(16px,4vw,80px)] py-6"
                aria-label="Mobile Navigation"
              >
                {NAV_LINKS.map((item) => {
                  const active = isPathMatch(location.pathname, item);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMenu}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between border-b border-sand-beige/40 py-3.5 text-xs uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown active:text-warm-brown ${
                        active
                          ? 'font-medium text-dark-brown'
                          : 'text-charcoal/80 hover:text-warm-brown'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && (
                        <span aria-hidden="true" className="h-1.5 w-1.5 bg-warm-brown" />
                      )}
                    </Link>
                  );
                })}

                <Link
                  to="/booking"
                  onClick={closeMenu}
                  className="mt-6 inline-flex items-center justify-center rounded-sm bg-dark-brown px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-ivory-white transition-colors duration-200 hover:bg-warm-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown focus-visible:ring-offset-2 active:scale-[0.99]"
                >
                  Book Consultation
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Backdrop overlay beneath open mobile drawer for click-outside & content separation */}
      <AnimatePresence>
        {isCompact && mobileOpen && (
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeMenu}
            className="fixed inset-x-0 bottom-0 top-20 z-30 bg-charcoal/35 backdrop-blur-[1px]"
          />
        )}
      </AnimatePresence>
    </>
  );
};
