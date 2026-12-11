import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Compass,
  Search,
  X,
  LayoutGrid,
  List,
  RefreshCw,
  Clock,
  Eye,
  EyeOff,
  ExternalLink,
  Layers,
  Film,
  ListChecks,
} from 'lucide-react';
import { toast } from 'sonner';
import { servicesApi } from '../../api/services.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Modal, ConfirmationDialog } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { MediaUploaderField } from '../../components/admin/MediaUploaderField';
import { extractApiErrorMessage, formatCurrency } from '../../utils/formatters';

const EMPTY_SERVICE = {
  name: '',
  shortDescription: '',
  detailedDescription: '',
  coverImage: null,
  galleryImages: [],
  promotionalVideo: null,
  featuresText: '',
  benefitsText: '',
  processSteps: [{ stepNumber: 1, title: '', description: '' }],
  estimatedDuration: '',
  startingAmount: '',
  startingCurrency: 'INR',
  startingUnit: 'project',
  isActive: true,
  displayOrder: 0,
  seoTitle: '',
  seoDescription: '',
};

const DISCIPLINE_PILLARS = [
  {
    code: '01',
    icon: Compass,
    title: 'Core Disciplines',
    desc: 'Define Architectural Planning, Interiors, 2D Floor Plans, 3D Elevations, and Landscape scopes.',
  },
  {
    code: '02',
    icon: ListChecks,
    title: 'Delivery Process',
    desc: 'Structure transparent phase-by-phase workflows, estimated durations, and key deliverables.',
  },
  {
    code: '03',
    icon: Film,
    title: 'Visual Showcase',
    desc: 'Attach cover photography, gallery frames, and walkthrough videos for each offering.',
  },
];

export const ServicesManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchServices = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const res = await servicesApi.getAll({ limit: 50 });
      setServices(res.data || []);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load services.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_SERVICE);
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditingId(svc._id);
    setForm({
      name: svc.name || '',
      shortDescription: svc.shortDescription || '',
      detailedDescription: svc.detailedDescription || '',
      coverImage: svc.coverImage || null,
      galleryImages: svc.galleryImages || [],
      promotionalVideo: svc.promotionalVideo || null,
      featuresText: (svc.features || []).join('\n'),
      benefitsText: (svc.benefits || []).join('\n'),
      processSteps:
        svc.processSteps?.length > 0
          ? svc.processSteps
          : [{ stepNumber: 1, title: '', description: '' }],
      estimatedDuration: svc.estimatedDuration || '',
      startingAmount: svc.startingPrice?.amount ?? '',
      startingCurrency: svc.startingPrice?.currency || 'INR',
      startingUnit: svc.startingPrice?.unit || 'project',
      isActive: svc.isActive !== false,
      displayOrder: svc.displayOrder ?? 0,
      seoTitle: svc.seoTitle || '',
      seoDescription: svc.seoDescription || '',
    });
    setModalOpen(true);
  };

  const toggleVisibility = async (svc) => {
    const nextActive = !svc.isActive;
    try {
      await servicesApi.update(svc._id, { isActive: nextActive });
      toast.success(nextActive ? 'Service set to Active.' : 'Service hidden from public view.');
      fetchServices({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      const cleanSteps = (form.processSteps || [])
        .filter((s) => s.title.trim() && s.description.trim())
        .map((s, idx) => ({
          stepNumber: idx + 1,
          title: s.title.trim(),
          description: s.description.trim(),
        }));

      const payload = {
        name: form.name.trim(),
        shortDescription: form.shortDescription.trim(),
        detailedDescription: form.detailedDescription.trim(),
        coverImage: form.coverImage || null,
        galleryImages: form.galleryImages || [],
        promotionalVideo: form.promotionalVideo || null,
        features: form.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        benefits: form.benefitsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        processSteps: cleanSteps,
        estimatedDuration: form.estimatedDuration.trim(),
        startingPrice:
          form.startingAmount !== ''
            ? {
                amount: Number(form.startingAmount),
                currency: form.startingCurrency,
                unit: form.startingUnit,
              }
            : undefined,
        isActive: Boolean(form.isActive),
        displayOrder: Number(form.displayOrder) || 0,
        seoTitle: form.seoTitle.trim(),
        seoDescription: form.seoDescription.trim(),
      };

      if (editingId) {
        await servicesApi.update(editingId, payload);
        toast.success('Service updated successfully.');
      } else {
        await servicesApi.create(payload);
        toast.success('Service created successfully.');
      }
      setModalOpen(false);
      fetchServices({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save service.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await servicesApi.remove(deleteTarget._id);
      toast.success('Service deleted.');
      setDeleteTarget(null);
      fetchServices({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((svc) => {
      if (visibilityFilter === 'active' && !svc.isActive) return false;
      if (visibilityFilter === 'hidden' && svc.isActive) return false;
      if (!q) return true;
      return (
        svc.name?.toLowerCase().includes(q) ||
        svc.slug?.toLowerCase().includes(q) ||
        svc.shortDescription?.toLowerCase().includes(q)
      );
    });
  }, [services, visibilityFilter, search]);

  const activeCount = services.filter((s) => s.isActive).length;
  const hiddenCount = services.filter((s) => !s.isActive).length;
  const pricedCount = services.filter((s) => s.startingPrice?.amount !== undefined).length;
  const isFiltered = visibilityFilter !== 'all' || Boolean(search.trim());

  const clearFilters = () => {
    setVisibilityFilter('all');
    setSearch('');
  };

  return (
    <>
      <SEOHead title="Manage Services" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Disciplines &amp; Offerings
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Services Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Configure architectural disciplines, consultation deliverables, timelines, and visibility.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Services layout view"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-dark-brown text-ivory-white'
                    : 'text-charcoal/60 hover:text-dark-brown'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'table'
                    ? 'bg-dark-brown text-ivory-white'
                    : 'text-charcoal/60 hover:text-dark-brown'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => fetchServices({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh services"
              className="inline-flex h-10 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown hover:bg-ivory-white/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-warm-brown ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <PrimaryButton onClick={openCreate} className="h-10">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Service</span>
            </PrimaryButton>
          </div>
        </section>

        {/* Compact Disciplines Snapshot Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Services Snapshot">
          {[
            { label: 'Total Services', value: services.length },
            { label: 'Active Live', value: activeCount },
            { label: 'Hidden Drafts', value: hiddenCount },
            { label: 'With Pricing', value: pricedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between border border-sand-beige/85 bg-pure-white px-4 py-3"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal/65">
                {stat.label}
              </span>
              <span className="font-serif text-2xl tabular-nums text-dark-brown">
                {stat.value}
              </span>
            </div>
          ))}
        </section>

        {/* Filter & Search Bar */}
        <section
          aria-label="Filter and Search Services"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Visibility filter">
            {[
              { key: 'all', label: 'All Disciplines' },
              { key: 'active', label: 'Active Live' },
              { key: 'hidden', label: 'Hidden' },
            ].map((tab) => {
              const active = visibilityFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setVisibilityFilter(tab.key)}
                  className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-dark-brown text-ivory-white'
                      : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-brown"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search discipline or slug..."
              aria-label="Search services"
              className="h-10 w-full rounded-sm border border-sand-beige bg-ivory-white/30 pl-10 pr-9 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-dark-brown focus:bg-pure-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-charcoal/50 hover:text-dark-brown"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {/* Main Content Area */}
        {loading ? (
          <SkeletonLoader count={4} type="table" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchServices()} />
        ) : filteredServices.length === 0 ? (
          <section
            aria-label="Empty Services State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching services found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No architectural disciplines match your current visibility filter or search query.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <SecondaryButton onClick={clearFilters}>Clear Filters</SecondaryButton>
                  <PrimaryButton onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Service
                  </PrimaryButton>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Blueprint CTA */}
                <div className="flex flex-col justify-between rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 p-7 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-dark-brown">
                      <Compass className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Practice Disciplines Setup
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Configure Studio Disciplines
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Publish your company&apos;s architectural and interior disciplines so visitors can
                      explore scope details, timelines, and request consultations directly.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <PrimaryButton onClick={openCreate}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Create First Service
                    </PrimaryButton>
                    <Link
                      to="/services"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <span>View Public Services</span>
                      <ExternalLink className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Right Disciplines Blueprint Index */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {DISCIPLINE_PILLARS.map((pillar) => {
                    const PillarIcon = pillar.icon;
                    return (
                      <div
                        key={pillar.code}
                        className="flex items-start gap-4 border border-sand-beige/80 bg-pure-white p-4 transition-colors hover:border-warm-brown"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-sand-beige bg-ivory-white/60 text-warm-brown">
                          <PillarIcon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-xs text-warm-brown">{pillar.code}</span>
                            <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-dark-brown">
                              {pillar.title}
                            </h3>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-charcoal/65">
                            {pillar.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        ) : viewMode === 'grid' ? (
          /* Editorial Card Grid View */
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Services Grid">
            {filteredServices.map((svc) => {
              const coverUrl = svc.coverImage?.url;
              const priceStr =
                svc.startingPrice?.amount !== undefined
                  ? formatCurrency(svc.startingPrice.amount, svc.startingPrice.currency || 'INR')
                  : null;

              return (
                <article
                  key={svc._id}
                  className="group flex flex-col justify-between overflow-hidden border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
                >
                  <div>
                    {/* Cover Visual */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-sand-beige/60 bg-ivory-white">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={svc.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-charcoal/40">
                          <Compass className="h-8 w-8 text-warm-brown/60" aria-hidden="true" />
                          <span className="text-[10px] uppercase tracking-[0.18em]">
                            No Cover Media
                          </span>
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span
                          className={`rounded-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${
                            svc.isActive
                              ? 'bg-dark-brown text-ivory-white'
                              : 'border border-sand-beige bg-pure-white/95 text-charcoal/75'
                          }`}
                        >
                          {svc.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </div>

                      <span className="absolute right-3 top-3 rounded-sm border border-sand-beige/70 bg-pure-white/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-dark-brown">
                        Order {svc.displayOrder ?? 0}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="p-5">
                      <h2 className="line-clamp-1 font-serif text-xl text-dark-brown">{svc.name}</h2>
                      <p className="mt-0.5 truncate text-xs text-charcoal/50">/{svc.slug}</p>
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-charcoal/70">
                        {svc.shortDescription}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-sand-beige/45 pt-3 text-xs text-charcoal/70">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                          {svc.estimatedDuration || 'Flexible timeline'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                          {(svc.processSteps || []).length} steps
                        </span>
                        {priceStr && (
                          <span className="font-medium text-dark-brown">From {priceStr}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between border-t border-sand-beige/60 bg-ivory-white/35 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(svc)}
                      title={svc.isActive ? 'Hide from public' : 'Activate on public site'}
                      aria-label={svc.isActive ? 'Hide service' : 'Activate service'}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      {svc.isActive ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-charcoal/50" />
                      )}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(svc)}
                        aria-label={`Edit ${svc.name}`}
                        className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                      >
                        <Pencil className="h-3 w-3 text-warm-brown" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(svc)}
                        title="Delete service"
                        aria-label={`Delete ${svc.name}`}
                        className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          /* Table View */
          <div className="overflow-x-auto border border-sand-beige bg-pure-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Service Name</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {filteredServices.map((svc) => (
                  <tr key={svc._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-16 shrink-0 overflow-hidden rounded-sm border border-sand-beige bg-ivory-white">
                          {svc.coverImage?.url ? (
                            <img
                              src={svc.coverImage.url}
                              alt={svc.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-warm-brown/60">
                              <Compass className="h-4 w-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-dark-brown">{svc.name}</p>
                          <p className="truncate text-xs text-charcoal/55">/{svc.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">{svc.displayOrder ?? 0}</td>
                    <td className="px-5 py-3.5 text-charcoal/75">{svc.estimatedDuration || '—'}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                          svc.isActive
                            ? 'bg-dark-brown text-ivory-white'
                            : 'border border-sand-beige bg-ivory-white text-charcoal/70'
                        }`}
                      >
                        {svc.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleVisibility(svc)}
                          title="Toggle visibility"
                          aria-label="Toggle visibility"
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          {svc.isActive ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-charcoal/50" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(svc)}
                          aria-label={`Edit ${svc.name}`}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(svc)}
                          aria-label={`Delete ${svc.name}`}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Service' : 'Create Service'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Service Name" name="name" required className="sm:col-span-2">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Estimated Duration" name="estimatedDuration">
              <input
                value={form.estimatedDuration}
                onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })}
                placeholder="e.g., 4–6 weeks"
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Display Order" name="displayOrder">
              <input
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Starting Price (Optional)" name="startingAmount">
              <input
                type="number"
                min={0}
                value={form.startingAmount}
                onChange={(e) => setForm({ ...form, startingAmount: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <div className="flex items-center gap-3 pt-6">
              <input
                id="svcActive"
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 accent-dark-brown"
              />
              <label htmlFor="svcActive" className="text-sm text-dark-brown">
                Active (visible on public website)
              </label>
            </div>

            <FormField label="Short Description" name="shortDescription" required className="sm:col-span-2">
              <textarea
                required
                rows={2}
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField
              label="Detailed Description"
              name="detailedDescription"
              required
              className="sm:col-span-2"
            >
              <textarea
                required
                rows={4}
                value={form.detailedDescription}
                onChange={(e) => setForm({ ...form, detailedDescription: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Features (one per line)" name="featuresText">
              <textarea
                rows={3}
                value={form.featuresText}
                onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Benefits (one per line)" name="benefitsText">
              <textarea
                rows={3}
                value={form.benefitsText}
                onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
          </div>

          <div className="space-y-3 border-t border-sand-beige/60 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-lg text-dark-brown">Process Steps</h4>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    processSteps: [
                      ...form.processSteps,
                      { stepNumber: form.processSteps.length + 1, title: '', description: '' },
                    ],
                  })
                }
                className="text-xs uppercase tracking-refined text-warm-brown underline"
              >
                + Add Step
              </button>
            </div>
            {form.processSteps.map((step, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-3 border border-sand-beige/50 p-3 sm:grid-cols-2">
                <input
                  placeholder={`Step ${idx + 1} Title`}
                  value={step.title}
                  onChange={(e) => {
                    const next = [...form.processSteps];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setForm({ ...form, processSteps: next });
                  }}
                  className={inputBaseClasses}
                />
                <input
                  placeholder="Step description"
                  value={step.description}
                  onChange={(e) => {
                    const next = [...form.processSteps];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setForm({ ...form, processSteps: next });
                  }}
                  className={inputBaseClasses}
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 border-t border-sand-beige/60 pt-4">
            <MediaUploaderField
              label="Cover Image"
              folder="services"
              mode="single-image"
              value={form.coverImage}
              onChange={(val) => setForm({ ...form, coverImage: val })}
            />
            <MediaUploaderField
              label="Gallery Images"
              folder="services"
              mode="multiple-images"
              value={form.galleryImages}
              onChange={(val) => setForm({ ...form, galleryImages: val })}
            />
            <MediaUploaderField
              label="Promotional Video (Optional)"
              folder="services"
              mode="single-video"
              value={form.promotionalVideo}
              onChange={(val) => setForm({ ...form, promotionalVideo: val })}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-sand-beige/60 pt-4">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={saving}>
              {editingId ? 'Save Service' : 'Create Service'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Service"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </>
  );
};
