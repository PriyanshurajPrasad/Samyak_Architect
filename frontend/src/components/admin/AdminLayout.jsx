import { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Compass,
  CalendarClock,
  MessageSquare,
  Users,
  Quote,
  FileText,
  Image as ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  Bell,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { dashboardApi } from '../../api/dashboard.api';
import BrandLogo from '../common/BrandLogo';

const SIDEBAR_STORAGE_KEY = 'samyak_admin_sidebar_collapsed';

const NAV_SECTIONS = [
  {
    id: 'main',
    label: 'Main Menu',
    items: [
      { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Projects', to: '/admin/projects', icon: Building2 },
      { label: 'Services', to: '/admin/services', icon: Compass },
      { label: 'Bookings', to: '/admin/bookings', icon: CalendarClock, badgeKey: 'pendingBookings' },
      { label: 'Enquiries', to: '/admin/enquiries', icon: MessageSquare, badgeKey: 'newEnquiries' },
      { label: 'Clients', to: '/admin/clients', icon: Users },
      { label: 'Testimonials', to: '/admin/testimonials', icon: Quote },
      { label: 'Blogs', to: '/admin/blogs', icon: FileText },
      { label: 'Media', to: '/admin/media', icon: ImageIcon },
    ],
  },
  {
    id: 'preferences',
    label: 'Preferences',
    items: [{ label: 'Settings', to: '/admin/settings', icon: Settings }],
  },
];

const readInitialCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [collapsed, setCollapsed] = useState(readInitialCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alerts, setAlerts] = useState({ pendingBookings: 0, newEnquiries: 0 });
  const [tooltip, setTooltip] = useState(null);

  const mobileTriggerRef = useRef(null);
  const drawerRef = useRef(null);
  const wasMobileOpenRef = useRef(false);

  // Close mobile drawer on route change and clear any lingering tooltip
  useEffect(() => {
    setMobileOpen(false);
    setTooltip(null);
  }, [location.pathname]);

  // Persist desktop collapse state across routes
  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors
    }
    setTooltip(null);
  }, [collapsed]);

  // Fetch overview alert counts
  useEffect(() => {
    dashboardApi
      .getOverview()
      .then((res) => {
        const d = res.data || {};
        setAlerts({
          pendingBookings: d.pendingBookings || 0,
          newEnquiries: d.newEnquiries || 0,
        });
      })
      .catch(() => {
        // Silent in layout header
      });
  }, [location.pathname]);

  // Mobile drawer: lock background scroll + handle Escape key + restore focus
  useEffect(() => {
    if (!mobileOpen) {
      if (wasMobileOpenRef.current) {
        wasMobileOpenRef.current = false;
        mobileTriggerRef.current?.focus();
      }
      return undefined;
    }

    wasMobileOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  // Flatten items for breadcrumb title resolution
  const allItems = NAV_SECTIONS.flatMap((s) => s.items);
  const currentItem = allItems.find((item) => location.pathname.startsWith(item.to));
  const totalNotifications = alerts.pendingBookings + alerts.newEnquiries;

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const showTooltip = useCallback(
    (label, event) => {
      if (!collapsed) return;
      const rect = event.currentTarget.getBoundingClientRect();
      setTooltip({
        label,
        top: rect.top + rect.height / 2,
        left: rect.right + 12,
      });
    },
    [collapsed]
  );

  const hideTooltip = useCallback(() => {
    setTooltip(null);
  }, []);

  const renderNavSections = ({ isCollapsed = false, isMobile = false }) => (
    <nav
      className={`flex-1 overflow-y-auto overflow-x-hidden py-5 ${
        isCollapsed ? 'px-2.5' : 'px-3.5'
      }`}
      aria-label="Admin Navigation"
    >
      {NAV_SECTIONS.map((section, sectionIdx) => (
        <div key={section.id} className={sectionIdx > 0 ? 'mt-5 pt-4 border-t border-sand-beige/12' : ''}>
          {!isCollapsed ? (
            <p className="px-3 pb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-warm-brown">
              {section.label}
            </p>
          ) : (
            sectionIdx === 0 && <span className="sr-only">{section.label}</span>
          )}

          <ul className="space-y-1">
            {section.items.map((item) => {
              const Icon = item.icon;
              const badgeCount = item.badgeKey ? alerts[item.badgeKey] || 0 : 0;

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => {
                      if (isMobile) setMobileOpen(false);
                    }}
                    onMouseEnter={(e) => !isMobile && showTooltip(item.label, e)}
                    onMouseLeave={!isMobile ? hideTooltip : undefined}
                    onFocus={(e) => !isMobile && showTooltip(item.label, e)}
                    onBlur={!isMobile ? hideTooltip : undefined}
                    aria-label={isCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center rounded-sm text-[12px] font-medium tracking-[0.06em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown ${
                        isCollapsed
                          ? 'h-10 justify-center px-0'
                          : 'h-10 justify-between px-3.5'
                      } ${
                        isActive
                          ? 'bg-dark-brown text-ivory-white'
                          : 'text-sand-beige/80 hover:bg-dark-brown/45 hover:text-ivory-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Subtle architectural left edge bar */}
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-sm transition-all duration-150 ${
                            isActive
                              ? 'h-5 bg-warm-brown opacity-100'
                              : 'h-0 bg-warm-brown/60 opacity-0 group-hover:h-3 group-hover:opacity-60'
                          }`}
                        />

                        <span className={`flex min-w-0 items-center ${isCollapsed ? '' : 'gap-3'}`}>
                          <Icon
                            className={`h-[17px] w-[17px] shrink-0 transition-colors duration-150 ${
                              isActive
                                ? 'text-sand-beige'
                                : 'text-warm-brown group-hover:text-sand-beige'
                            }`}
                            aria-hidden="true"
                          />
                          {!isCollapsed && (
                            <span className="truncate uppercase tracking-[0.12em]">
                              {item.label}
                            </span>
                          )}
                        </span>

                        {!isCollapsed && badgeCount > 0 && (
                          <span
                            className={`ml-2 inline-flex min-w-[20px] items-center justify-center rounded-sm px-1.5 py-0.5 text-[10px] font-medium ${
                              isActive
                                ? 'bg-warm-brown text-pure-white'
                                : 'border border-sand-beige/25 bg-charcoal text-sand-beige'
                            }`}
                          >
                            {badgeCount}
                          </span>
                        )}

                        {isCollapsed && badgeCount > 0 && (
                          <span
                            aria-hidden="true"
                            className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-warm-brown"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory-white text-charcoal">
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        aria-label="Studio Admin Sidebar"
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-dark-brown/40 bg-charcoal text-ivory-white lg:flex ${
          prefersReducedMotion ? '' : 'transition-[width] duration-200 ease-out'
        } ${collapsed ? 'w-[76px]' : 'w-[264px]'}`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-[72px] shrink-0 items-center border-b border-sand-beige/15 ${
            collapsed ? 'justify-center px-3' : 'justify-between px-5'
          }`}
        >
          {!collapsed ? (
            <>
              <Link
                to="/admin/dashboard"
                className="inline-flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
              >
                <BrandLogo variant="white" size="sm" />
                <span className="border border-warm-brown/50 bg-dark-brown/40 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-sand-beige">
                  Admin
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                aria-expanded={true}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-sand-beige/15 text-sand-beige/80 transition-colors hover:border-warm-brown/60 hover:bg-dark-brown/50 hover:text-ivory-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link
              to="/admin/dashboard"
              aria-label="SAMYAK Admin Dashboard"
              onMouseEnter={(e) => showTooltip('SAMYAK Studio Admin', e)}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip('SAMYAK Studio Admin', e)}
              onBlur={hideTooltip}
              className="flex items-center justify-center rounded-sm p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
            >
              <BrandLogo variant="symbol-light" size="sm" />
            </Link>
          )}
        </div>

        {/* Dedicated Expand Trigger in Collapsed State */}
        {collapsed && (
          <div className="flex justify-center border-b border-sand-beige/10 py-2.5">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              onMouseEnter={(e) => showTooltip('Expand sidebar', e)}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip('Expand sidebar', e)}
              onBlur={hideTooltip}
              aria-label="Expand sidebar"
              aria-expanded={false}
              className="flex h-8 w-11 items-center justify-center rounded-sm border border-sand-beige/15 text-sand-beige/80 transition-colors hover:border-warm-brown/60 hover:bg-dark-brown/50 hover:text-ivory-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Structured Navigation */}
        {renderNavSections({ isCollapsed: collapsed, isMobile: false })}

        {/* Sidebar Footer: Sign Out */}
        <div className={`shrink-0 border-t border-sand-beige/15 ${collapsed ? 'p-2.5' : 'p-3.5'}`}>
          <button
            type="button"
            onClick={handleLogout}
            onMouseEnter={(e) => showTooltip('Sign Out', e)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => showTooltip('Sign Out', e)}
            onBlur={hideTooltip}
            aria-label={collapsed ? 'Sign Out' : undefined}
            className={`group flex h-10 w-full items-center rounded-sm text-xs font-medium uppercase tracking-[0.14em] text-sand-beige/85 transition-colors hover:bg-dark-brown/75 hover:text-ivory-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown ${
              collapsed ? 'justify-center px-0' : 'gap-3 px-3.5'
            }`}
          >
            <LogOut
              className="h-4 w-4 shrink-0 text-warm-brown transition-colors group-hover:text-ivory-white"
              aria-hidden="true"
            />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Fixed Tooltip for Collapsed Desktop Sidebar (unclipped by overflow-y-auto) */}
      {collapsed && tooltip && (
        <div
          role="tooltip"
          style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
          className="pointer-events-none fixed z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-sm border border-warm-brown/50 bg-charcoal px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory-white shadow-subtle lg:block"
        >
          {tooltip.label}
        </div>
      )}

      {/* Mobile / Tablet Off-Canvas Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Admin Navigation Drawer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-charcoal/65 backdrop-blur-[1px]"
              aria-hidden="true"
            />
            <motion.aside
              ref={drawerRef}
              initial={prefersReducedMotion ? { x: 0 } : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { x: 0 } : { x: '-100%' }}
              transition={prefersReducedMotion ? { duration: 0 } : { type: 'tween', duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-dark-brown/40 bg-charcoal text-ivory-white"
            >
              <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-sand-beige/15 px-5">
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
                >
                  <BrandLogo variant="white" size="sm" />
                  <span className="border border-warm-brown/50 bg-dark-brown/40 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.2em] text-sand-beige">
                    Admin
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar"
                  className="flex h-8 w-8 items-center justify-center rounded-sm border border-sand-beige/15 text-sand-beige transition-colors hover:border-warm-brown/60 hover:bg-dark-brown/50 hover:text-ivory-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {renderNavSections({ isCollapsed: false, isMobile: true })}

              <div className="shrink-0 border-t border-sand-beige/15 p-3.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="group flex h-10 w-full items-center gap-3 rounded-sm px-3.5 text-xs font-medium uppercase tracking-[0.14em] text-sand-beige/85 transition-colors hover:bg-dark-brown/75 hover:text-ivory-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown"
                >
                  <LogOut className="h-4 w-4 shrink-0 text-warm-brown group-hover:text-ivory-white" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-sand-beige/70 bg-pure-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-sand-beige/80 bg-ivory-white/40 text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-brown lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav className="flex items-center gap-2 text-xs" aria-label="Breadcrumb">
              <Link
                to="/admin/dashboard"
                className="uppercase tracking-[0.16em] text-charcoal/55 transition-colors hover:text-dark-brown"
              >
                Studio
              </Link>
              <span className="text-warm-brown" aria-hidden="true">/</span>
              <span className="font-medium uppercase tracking-[0.14em] text-dark-brown">
                {currentItem?.label || 'Dashboard'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <Link
              to="/admin/bookings"
              title={`${alerts.pendingBookings} pending bookings, ${alerts.newEnquiries} new enquiries`}
              className="relative flex h-9 items-center gap-2 rounded-sm border border-sand-beige/80 bg-ivory-white/50 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white"
            >
              <Bell className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
              <span className="hidden sm:inline">Alerts</span>
              {totalNotifications > 0 && (
                <span className="inline-flex min-w-[18px] items-center justify-center rounded-sm bg-dark-brown px-1.5 py-0.5 text-[10px] font-medium text-ivory-white">
                  {totalNotifications}
                </span>
              )}
            </Link>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-9 items-center gap-1.5 rounded-sm border border-sand-beige/80 bg-pure-white px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 sm:inline-flex"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-2.5 border-l border-sand-beige/70 pl-3 sm:pl-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-dark-brown font-serif text-base text-ivory-white">
                {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <div className="hidden text-left md:block">
                <p className="text-xs font-medium leading-tight text-dark-brown">{admin?.name}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-warm-brown">
                  {admin?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
