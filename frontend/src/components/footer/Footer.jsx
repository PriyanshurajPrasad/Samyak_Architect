import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowUpRight, ArrowRight, ArrowUp, Calendar } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { servicesApi } from '../../api/services.api';
import { DEMO_SERVICES, ENABLE_DEMO_SERVICES } from '../../data/demoServices';
import { Modal } from '../common/Modal';
import BrandLogo from '../common/BrandLogo';

const NAV_QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Studio', to: '/about' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Services', to: '/services' },
  { label: 'Client Stories', to: '/testimonials' },
  { label: 'The Journal', to: '/journal' },
  { label: 'Contact', to: '/contact' },
];

export const Footer = () => {
  const { settings } = useSettings();
  const [services, setServices] = useState([]);
  const [legalModal, setLegalModal] = useState(null);

  useEffect(() => {
    let active = true;
    servicesApi
      .getAll({ limit: 7 })
      .then((res) => {
        if (!active) return;
        const items = res.data || [];
        if (items.length > 0) {
          setServices(items);
        } else if (ENABLE_DEMO_SERVICES) {
          setServices(DEMO_SERVICES);
        }
      })
      .catch(() => {
        if (active && ENABLE_DEMO_SERVICES) {
          setServices(DEMO_SERVICES);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const companyName = 'SAMYAK';
  const logoUrl = settings?.logoUrl || settings?.logo?.url;

  const address =
    settings?.officeAddress?.formattedAddress ||
    [
      settings?.officeAddress?.street,
      settings?.officeAddress?.city,
      settings?.officeAddress?.state,
      settings?.officeAddress?.country,
    ]
      .filter(Boolean)
      .join(', ');

  const isSafeHttpUrl = (val = '') => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const socialEntries = Object.entries(settings?.socialMediaUrls || {}).filter(
    ([, url]) => Boolean(url) && isSafeHttpUrl(url)
  );

  const hasContactMeta = Boolean(settings?.contactEmail || settings?.contactPhone || address);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-sand-beige/25 bg-charcoal text-ivory-white">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        {/* Top Architectural Brand & Action Band */}
        <div className="mb-14 flex flex-col justify-between gap-8 border-b border-sand-beige/15 pb-12 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <Link to="/" aria-label={`${companyName} Home`} className="inline-flex items-center focus:outline-none">
              <BrandLogo variant="white" size="lg" logoUrl={logoUrl} alt={companyName} />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-sand-beige/85">
              {settings?.companyDescription ||
                settings?.footerContent?.tagline ||
                'Architectural planning, interior design, and spatial craftsmanship tailored to enduring lifestyles.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 border border-sand-beige/45 px-5 py-3 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:border-ivory-white hover:bg-ivory-white hover:text-dark-brown"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 bg-warm-brown px-5 py-3 text-xs font-medium uppercase tracking-editorial text-ivory-white transition hover:bg-ivory-white hover:text-dark-brown"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Book Consultation</span>
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-10 w-10 items-center justify-center border border-sand-beige/30 text-sand-beige transition hover:border-warm-brown hover:text-ivory-white"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main 12-Column Architectural Directory */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 lg:gap-12">
          {/* Column 1: Practice Focus & Socials */}
          <div className="space-y-6 md:col-span-4">
            <div>
              <h4 className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Practice Focus
              </h4>
              <p className="text-sm leading-relaxed text-ivory-white/75">
                Quiet luxury grounded in natural daylight, spatial proportion, and tactile
                materiality across residential and commercial environments.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Residential', 'Commercial', 'Interiors', 'Landscape'].map((scope) => (
                  <span
                    key={scope}
                    className="border border-sand-beige/25 bg-dark-brown/25 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-sand-beige"
                  >
                    {scope}
                  </span>
                ))}
              </div>
            </div>

            {socialEntries.length > 0 && (
              <div>
                <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-sand-beige/75">
                  Follow Studio
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {socialEntries.map(([platform, url]) => (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 border border-sand-beige/30 px-2.5 py-1 text-[11px] uppercase tracking-refined text-sand-beige transition hover:border-warm-brown hover:text-ivory-white"
                    >
                      {platform}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Column 2: Explore Navigation */}
          <div className="md:col-span-2">
            <h4 className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory-white/80">
              {NAV_QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-2 transition hover:text-sand-beige"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-sand-beige/35 transition-colors group-hover:bg-warm-brown"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Studio Services */}
          <div className="md:col-span-3">
            <h4 className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
              Disciplines
            </h4>
            {services.length > 0 ? (
              <ul className="space-y-2.5 text-sm text-ivory-white/80">
                {services.map((svc) => (
                  <li key={svc._id || svc.slug}>
                    <Link
                      to={`/services/${svc.slug}`}
                      className="group inline-flex items-center gap-2 transition hover:text-sand-beige"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-sand-beige/35 transition-colors group-hover:bg-warm-brown"
                      />
                      <span>{svc.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-2.5 text-sm text-ivory-white/80">
                <li>
                  <Link to="/services" className="hover:text-sand-beige">
                    Explore All Services
                  </Link>
                </li>
                <li>
                  <Link to="/booking" className="hover:text-sand-beige">
                    Request Consultation
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* Column 4: Studio Desk / Contact */}
          <div className="md:col-span-3">
            <h4 className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
              Studio Desk
            </h4>

            {hasContactMeta ? (
              <ul className="space-y-3.5 text-sm text-ivory-white/85">
                {settings?.contactEmail && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" aria-hidden="true" />
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="break-all hover:text-sand-beige"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
                {settings?.contactPhone && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" aria-hidden="true" />
                    <a href={`tel:${settings.contactPhone}`} className="hover:text-sand-beige">
                      {settings.contactPhone}
                    </a>
                  </li>
                )}
                {address && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-warm-brown" aria-hidden="true" />
                    <span className="leading-relaxed text-ivory-white/80">{address}</span>
                  </li>
                )}
              </ul>
            ) : (
              <div className="space-y-4 border border-sand-beige/20 bg-dark-brown/30 p-5">
                <p className="text-xs leading-relaxed text-sand-beige/90">
                  Connect directly with our architectural team to share your plot location, drawings,
                  or consultation schedule.
                </p>
                <div className="space-y-2.5 border-t border-sand-beige/15 pt-3.5 text-xs">
                  <Link
                    to="/contact"
                    className="flex items-center justify-between font-medium uppercase tracking-[0.16em] text-ivory-white transition hover:text-warm-brown"
                  >
                    <span>Project Enquiry Form</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/booking"
                    className="flex items-center justify-between font-medium uppercase tracking-[0.16em] text-sand-beige transition hover:text-ivory-white"
                  >
                    <span>Book Consultation</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-sand-beige/15 pt-7 text-xs text-sand-beige/75 sm:flex-row">
          <p>
            {settings?.footerContent?.copyrightText ||
              `\u00A9 ${new Date().getFullYear()} ${companyName}. All rights reserved.`}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="transition hover:text-ivory-white"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="transition hover:text-ivory-white"
            >
              Terms &amp; Conditions
            </button>
            <Link to="/account" className="transition hover:text-ivory-white">
              Client Portal
            </Link>
            <Link to="/admin/login" className="transition hover:text-ivory-white">
              Admin
            </Link>
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
      >
        {legalModal === 'privacy' ? (
          <div className="space-y-3 text-sm leading-relaxed text-charcoal/80">
            <p>
              {companyName} collects contact details, project briefs, and optional attachments
              solely to review consultation bookings and respond to architectural enquiries.
            </p>
            <p>
              Your personal information is stored securely and is never sold or shared with
              third-party marketers. To request updates or deletion of your records, please reach
              out via our Contact page.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm leading-relaxed text-charcoal/80">
            <p>
              All architectural renders, floor plans, drawings, and editorial materials presented on
              this website remain the intellectual property of {companyName}.
            </p>
            <p>
              Submitted consultation requests remain pending until formally reviewed and confirmed
              by our architectural desk.
            </p>
          </div>
        )}
      </Modal>
    </footer>
  );
};
