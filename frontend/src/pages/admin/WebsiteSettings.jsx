import { useEffect, useState } from 'react';
import {
  Building2,
  MapPin,
  Clock,
  Share2,
  Globe,
  RefreshCw,
  Save,
  Mail,
  Phone,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { toast } from 'sonner';
import { settingsApi } from '../../api/settings.api';
import { useSettings } from '../../context/SettingsContext';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { LoadingSpinner, ErrorState } from '../../components/common/FeedbackStates';
import { MediaUploaderField } from '../../components/admin/MediaUploaderField';
import BrandLogo from '../../components/common/BrandLogo';
import { extractApiErrorMessage } from '../../utils/formatters';

const DEFAULT_HOURS = [
  { day: 'Monday – Friday', open: '09:30', close: '18:30', isClosed: false },
  { day: 'Saturday', open: '10:00', close: '16:00', isClosed: false },
  { day: 'Sunday', open: '', close: '', isClosed: true },
];

export const WebsiteSettings = () => {
  const { reloadSettings } = useSettings();
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    companyName: '',
    logo: null,
    logoUrl: '',
    companyDescription: '',
    contactEmail: '',
    contactPhone: '',
    whatsappNumber: '',
    formattedAddress: '',
    city: '',
    state: '',
    country: '',
    googleMapsUrl: '',
    latitude: '',
    longitude: '',
    instagram: '',
    facebook: '',
    linkedin: '',
    youtube: '',
    pinterest: '',
    businessHours: DEFAULT_HOURS,
    tagline: '',
    copyrightText: '',
    metaTitle: '',
    metaDescription: '',
  });

  const loadAdminSettings = async ({ silent = false } = {}) => {
    if (silent) {
      setReloading(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const res = await settingsApi.getAdmin();
      const s = res.data || {};
      setForm({
        companyName: s.companyName || '',
        logo: s.logo || null,
        logoUrl: s.logoUrl || '',
        companyDescription: s.companyDescription || '',
        contactEmail: s.contactEmail || '',
        contactPhone: s.contactPhone || '',
        whatsappNumber: s.whatsappNumber || '',
        formattedAddress: s.officeAddress?.formattedAddress || '',
        city: s.officeAddress?.city || '',
        state: s.officeAddress?.state || '',
        country: s.officeAddress?.country || '',
        googleMapsUrl: s.googleMapsUrl || '',
        latitude: s.officeCoordinates?.latitude ?? '',
        longitude: s.officeCoordinates?.longitude ?? '',
        instagram: s.socialMediaUrls?.instagram || '',
        facebook: s.socialMediaUrls?.facebook || '',
        linkedin: s.socialMediaUrls?.linkedin || '',
        youtube: s.socialMediaUrls?.youtube || '',
        pinterest: s.socialMediaUrls?.pinterest || '',
        businessHours: s.businessHours?.length ? s.businessHours : DEFAULT_HOURS,
        tagline: s.footerContent?.tagline || '',
        copyrightText: s.footerContent?.copyrightText || '',
        metaTitle: s.seoDefaults?.metaTitle || '',
        metaDescription: s.seoDefaults?.metaDescription || '',
      });
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Failed to load website settings.'));
    } finally {
      setLoading(false);
      setReloading(false);
    }
  };

  useEffect(() => {
    loadAdminSettings();
  }, []);

  const updateHourRow = (index, patch) => {
    setForm((prev) => {
      const next = [...prev.businessHours];
      next[index] = { ...next[index], ...patch };
      return { ...prev, businessHours: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const payload = {
        companyName: form.companyName.trim(),
        logo: form.logo || null,
        logoUrl: form.logo?.url || form.logoUrl.trim(),
        companyDescription: form.companyDescription.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        whatsappNumber: form.whatsappNumber.trim(),
        officeAddress: {
          formattedAddress: form.formattedAddress.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country.trim(),
        },
        googleMapsUrl: form.googleMapsUrl.trim(),
        officeCoordinates: {
          latitude: form.latitude !== '' ? Number(form.latitude) : null,
          longitude: form.longitude !== '' ? Number(form.longitude) : null,
        },
        socialMediaUrls: {
          instagram: form.instagram.trim(),
          facebook: form.facebook.trim(),
          linkedin: form.linkedin.trim(),
          youtube: form.youtube.trim(),
          pinterest: form.pinterest.trim(),
        },
        businessHours: form.businessHours,
        footerContent: {
          tagline: form.tagline.trim(),
          copyrightText: form.copyrightText.trim(),
        },
        seoDefaults: {
          metaTitle: form.metaTitle.trim(),
          metaDescription: form.metaDescription.trim(),
        },
      };

      await settingsApi.update(payload);
      await reloadSettings();
      toast.success('Website settings updated.');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to update website settings.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading website settings..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadAdminSettings()} />;

  const checklist = [
    {
      id: 'section-brand',
      code: '01',
      label: 'Brand Identity',
      ready: Boolean(form.companyName.trim()),
      icon: Building2,
    },
    {
      id: 'section-contact',
      code: '02',
      label: 'Contact & Location',
      ready: Boolean(form.contactEmail.trim() && form.contactPhone.trim()),
      icon: MapPin,
    },
    {
      id: 'section-hours',
      code: '03',
      label: 'Studio Hours',
      ready: Boolean(form.businessHours?.length),
      icon: Clock,
    },
    {
      id: 'section-social',
      code: '04',
      label: 'Social & SEO Defaults',
      ready: Boolean(form.metaTitle.trim() || form.tagline.trim()),
      icon: Globe,
    },
  ];

  const completedSections = checklist.filter((c) => c.ready).length;

  return (
    <>
      <SEOHead title="Website Settings" />
      <form onSubmit={handleSave} className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Studio Configuration
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Website Settings
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Configure SAMYAK studio identity, verified contact points, studio timings, social profiles, and SEO defaults.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadAdminSettings({ silent: true })}
              disabled={reloading}
              aria-label="Reload settings"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-warm-brown ${reloading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Reload</span>
            </button>

            <PrimaryButton type="submit" loading={saving} className="h-10">
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Settings</span>
            </PrimaryButton>
          </div>
        </section>

        {/* Two-Column Architectural Configuration Workspace */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* LEFT: Live Studio Card Preview & Section Index */}
          <aside className="space-y-5 xl:col-span-4">
            {/* Sticky Summary Column on XL screens */}
            <div className="space-y-5 xl:sticky xl:top-24">
              {/* Public Identity Card Preview */}
              <div className="border border-sand-beige/85 bg-charcoal p-6 text-ivory-white">
                <div className="flex items-center justify-between border-b border-ivory-white/15 pb-4">
                  <BrandLogo
                    variant="white"
                    size="sm"
                    logoUrl={form.logo?.url || form.logoUrl}
                    alt={form.companyName || 'SAMYAK'}
                  />
                  <span className="border border-warm-brown/50 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-sand-beige">
                    Live Preview
                  </span>
                </div>

                <div className="mt-5 space-y-2.5 text-xs">
                  <p className="font-serif text-xl text-ivory-white">
                    {form.companyName.trim() || 'SAMYAK Architecture & Interiors'}
                  </p>
                  {form.companyDescription.trim() && (
                    <p className="line-clamp-2 text-sand-beige/80">
                      {form.companyDescription}
                    </p>
                  )}

                  <div className="space-y-1.5 border-t border-ivory-white/15 pt-3.5 text-sand-beige/85">
                    <p className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-warm-brown" aria-hidden="true" />
                      {form.contactEmail.trim() || 'Email pending configuration'}
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-warm-brown" aria-hidden="true" />
                      {form.contactPhone.trim() || 'Phone pending configuration'}
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-warm-brown" aria-hidden="true" />
                      {form.formattedAddress.trim() ||
                        [form.city, form.state].filter(Boolean).join(', ') ||
                        'Studio address pending configuration'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section Navigation & Completion Index */}
              <div className="border border-sand-beige/85 bg-pure-white p-5">
                <div className="mb-3 flex items-center justify-between border-b border-sand-beige/55 pb-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-warm-brown">
                    Configuration Sections
                  </span>
                  <span className="text-xs font-medium text-dark-brown">
                    {completedSections}/{checklist.length} ready
                  </span>
                </div>
                <nav className="space-y-1.5" aria-label="Settings Sections">
                  {checklist.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className="flex items-center justify-between rounded-sm border border-transparent px-3 py-2 text-xs transition-colors hover:border-sand-beige/80 hover:bg-ivory-white/50"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-serif text-xs text-warm-brown">{item.code}</span>
                          <ItemIcon className="h-3.5 w-3.5 text-dark-brown" aria-hidden="true" />
                          <span className="font-medium text-dark-brown">{item.label}</span>
                        </span>
                        {item.ready ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-sand-beige" aria-hidden="true" />
                        )}
                      </a>
                    );
                  })}
                </nav>
              </div>
            </div>
          </aside>

          {/* RIGHT: Form Sections */}
          <div className="space-y-6 xl:col-span-8">
            {/* 01 Brand Identity */}
            <section
              id="section-brand"
              className="scroll-mt-24 space-y-5 border border-sand-beige/85 bg-pure-white p-6"
            >
              <div className="flex items-center justify-between border-b border-sand-beige/55 pb-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                    01 &middot; Studio Identity
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-dark-brown">Brand Identity</h2>
                </div>
                <Building2 className="h-5 w-5 text-warm-brown/80" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Company Name" name="companyName" className="sm:col-span-2">
                  <input
                    id="companyName"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    placeholder="SAMYAK"
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Company Description" name="companyDescription" className="sm:col-span-2">
                  <textarea
                    id="companyDescription"
                    rows={3}
                    value={form.companyDescription}
                    onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
                    placeholder="Architecture, interior design, and bespoke spatial craftsmanship..."
                    className={inputBaseClasses}
                  />
                </FormField>
                <div className="sm:col-span-2">
                  <MediaUploaderField
                    label="Custom Studio Logo Override (Cloudinary Optional)"
                    folder="settings"
                    mode="single-image"
                    value={form.logo}
                    onChange={(val) => setForm({ ...form, logo: val, logoUrl: val?.url || '' })}
                    helperText="Leave empty to use the built-in SAMYAK vector monogram."
                  />
                </div>
              </div>
            </section>

            {/* 02 Contact & Studio Location */}
            <section
              id="section-contact"
              className="scroll-mt-24 space-y-5 border border-sand-beige/85 bg-pure-white p-6"
            >
              <div className="flex items-center justify-between border-b border-sand-beige/55 pb-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                    02 &middot; Direct Channels &amp; Map
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-dark-brown">
                    Contact &amp; Studio Location
                  </h2>
                </div>
                <MapPin className="h-5 w-5 text-warm-brown/80" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Contact Email" name="contactEmail">
                  <input
                    id="contactEmail"
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    placeholder="studio@example.com"
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Contact Phone" name="contactPhone">
                  <input
                    id="contactPhone"
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="WhatsApp Business Number" name="whatsappNumber">
                  <input
                    id="whatsappNumber"
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    placeholder="+919876543210"
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Google Maps URL" name="googleMapsUrl">
                  <input
                    id="googleMapsUrl"
                    type="url"
                    value={form.googleMapsUrl}
                    onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
                    placeholder="https://maps.google.com/..."
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Formatted Office Address" name="formattedAddress" className="sm:col-span-2">
                  <input
                    id="formattedAddress"
                    value={form.formattedAddress}
                    onChange={(e) => setForm({ ...form, formattedAddress: e.target.value })}
                    placeholder="Full street address displayed on Contact & Footer"
                    className={inputBaseClasses}
                  />
                </FormField>
                <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-3">
                  <FormField label="City" name="city">
                    <input
                      id="city"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={inputBaseClasses}
                    />
                  </FormField>
                  <FormField label="State" name="state">
                    <input
                      id="state"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className={inputBaseClasses}
                    />
                  </FormField>
                  <FormField label="Country" name="country">
                    <input
                      id="country"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className={inputBaseClasses}
                    />
                  </FormField>
                </div>
                <FormField label="Latitude" name="latitude">
                  <input
                    id="latitude"
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Longitude" name="longitude">
                  <input
                    id="longitude"
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
              </div>
            </section>

            {/* 03 Studio Operating Hours */}
            <section
              id="section-hours"
              className="scroll-mt-24 space-y-5 border border-sand-beige/85 bg-pure-white p-6"
            >
              <div className="flex items-center justify-between border-b border-sand-beige/55 pb-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                    03 &middot; Schedule Availability
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-dark-brown">Studio Business Hours</h2>
                </div>
                <Clock className="h-5 w-5 text-warm-brown/80" aria-hidden="true" />
              </div>

              <div className="space-y-3">
                {form.businessHours.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 items-center gap-3 border border-sand-beige/65 bg-ivory-white/35 p-3.5 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5">
                      <input
                        value={row.day}
                        onChange={(e) => updateHourRow(idx, { day: e.target.value })}
                        placeholder="Day range"
                        aria-label={`Business hours day row ${idx + 1}`}
                        className={inputBaseClasses}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        value={row.open}
                        disabled={row.isClosed}
                        onChange={(e) => updateHourRow(idx, { open: e.target.value })}
                        placeholder="09:30"
                        aria-label={`Open time row ${idx + 1}`}
                        className={inputBaseClasses}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        value={row.close}
                        disabled={row.isClosed}
                        onChange={(e) => updateHourRow(idx, { close: e.target.value })}
                        placeholder="18:30"
                        aria-label={`Close time row ${idx + 1}`}
                        className={inputBaseClasses}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs text-dark-brown sm:col-span-2 sm:justify-end">
                      <input
                        type="checkbox"
                        checked={Boolean(row.isClosed)}
                        onChange={(e) => updateHourRow(idx, { isClosed: e.target.checked })}
                        className="h-4 w-4 accent-dark-brown"
                      />
                      <span>Closed</span>
                    </label>
                  </div>
                ))}
              </div>
            </section>

            {/* 04 Social, Footer & SEO Defaults */}
            <section
              id="section-social"
              className="scroll-mt-24 space-y-5 border border-sand-beige/85 bg-pure-white p-6"
            >
              <div className="flex items-center justify-between border-b border-sand-beige/55 pb-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                    04 &middot; Presence &amp; Search
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-dark-brown">
                    Social, Footer &amp; SEO Defaults
                  </h2>
                </div>
                <Share2 className="h-5 w-5 text-warm-brown/80" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Instagram URL" name="instagram">
                  <input
                    id="instagram"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Facebook URL" name="facebook">
                  <input
                    id="facebook"
                    value={form.facebook}
                    onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="LinkedIn URL" name="linkedin">
                  <input
                    id="linkedin"
                    value={form.linkedin}
                    onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="YouTube URL" name="youtube">
                  <input
                    id="youtube"
                    value={form.youtube}
                    onChange={(e) => setForm({ ...form, youtube: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Pinterest URL" name="pinterest" className="sm:col-span-2">
                  <input
                    id="pinterest"
                    value={form.pinterest}
                    onChange={(e) => setForm({ ...form, pinterest: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Footer Tagline" name="tagline" className="sm:col-span-2">
                  <input
                    id="tagline"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Copyright Text" name="copyrightText" className="sm:col-span-2">
                  <input
                    id="copyrightText"
                    value={form.copyrightText}
                    onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Default SEO Title" name="metaTitle" className="sm:col-span-2">
                  <input
                    id="metaTitle"
                    value={form.metaTitle}
                    onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
                <FormField label="Default SEO Description" name="metaDescription" className="sm:col-span-2">
                  <textarea
                    id="metaDescription"
                    rows={2}
                    value={form.metaDescription}
                    onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                    className={inputBaseClasses}
                  />
                </FormField>
              </div>
            </section>

            {/* Bottom Save Strip */}
            <div className="flex flex-col items-center justify-between gap-3 border border-sand-beige/85 bg-pure-white p-5 sm:flex-row">
              <p className="text-xs text-charcoal/65">
                Changes apply immediately across the Navbar, Footer, Contact page, and SEO metadata after saving.
              </p>
              <PrimaryButton type="submit" loading={saving} className="w-full sm:w-auto">
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Website Settings</span>
              </PrimaryButton>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};
