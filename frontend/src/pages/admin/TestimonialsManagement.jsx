import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X as XIcon,
  Star,
  Eye,
  Link2,
  Quote,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { testimonialsApi } from '../../api/testimonials.api';
import { projectsApi } from '../../api/projects.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { Modal, ConfirmationDialog } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { MediaUploaderField } from '../../components/admin/MediaUploaderField';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';
import { handleImageFallback, INLINE_SVG_FALLBACK } from '../../utils/mediaFallbacks';

const STATUSES = ['pending', 'approved', 'rejected'];

const EMPTY_FORM = {
  clientName: '',
  clientDesignation: '',
  content: '',
  rating: 5,
  clientImage: null,
  relatedProject: '',
  approvalStatus: 'approved',
  isFeatured: false,
};

const REVIEW_PILLARS = [
  {
    code: '01',
    icon: ShieldCheck,
    title: 'Approval Workflow',
    desc: 'Submitted feedback stays pending moderation until reviewed and explicitly approved.',
  },
  {
    code: '02',
    icon: Link2,
    title: 'Project Linking',
    desc: 'Connect client perspectives directly to published portfolio residences or workspaces.',
  },
  {
    code: '03',
    icon: Sparkles,
    title: 'Featured Spotlight',
    desc: 'Highlight editorial stories on the Homepage and the Client Perspectives showcase.',
  },
];

const getStatusBadgeClasses = (status) => {
  if (status === 'approved') {
    return 'bg-dark-brown text-ivory-white';
  }
  if (status === 'pending') {
    return 'bg-warm-brown/20 text-dark-brown border border-warm-brown/40';
  }
  return 'border border-sand-beige bg-ivory-white/60 text-charcoal/70';
};

export const TestimonialsManagement = () => {
  const [items, setItems] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const [detailTarget, setDetailTarget] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [confirmModeration, setConfirmModeration] = useState(null);
  const [moderating, setModerating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTestimonials = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const params = { page, limit: 12 };
        if (statusFilter) params.approvalStatus = statusFilter;
        const res = await testimonialsApi.getAll(params);
        setItems(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load testimonials.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter]
  );

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  useEffect(() => {
    projectsApi
      .getAll({ limit: 100 })
      .then((res) => setProjects(res.data || []))
      .catch(() => setProjects([]));
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditingId(t._id);
    setForm({
      clientName: t.clientName || '',
      clientDesignation: t.clientDesignation || '',
      content: t.content || '',
      rating: t.rating || 5,
      clientImage: t.clientImage || null,
      relatedProject: t.relatedProject?._id || t.relatedProject || '',
      approvalStatus: t.approvalStatus || 'pending',
      isFeatured: Boolean(t.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const payload = {
        clientName: form.clientName.trim(),
        clientDesignation: form.clientDesignation.trim(),
        content: form.content.trim(),
        rating: Number(form.rating),
        clientImage: form.clientImage || null,
        relatedProject: form.relatedProject || null,
        approvalStatus: form.approvalStatus,
        isFeatured: Boolean(form.isFeatured),
      };
      if (editingId) {
        await testimonialsApi.update(editingId, payload);
        toast.success('Testimonial updated.');
      } else {
        await testimonialsApi.create(payload);
        toast.success('Testimonial created.');
      }
      setModalOpen(false);
      fetchTestimonials({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const executeConfirmedModeration = async () => {
    if (!confirmModeration || moderating) return;
    setModerating(true);
    try {
      await testimonialsApi.update(confirmModeration.item._id, {
        approvalStatus: confirmModeration.status,
      });
      toast.success(`Testimonial marked as ${confirmModeration.status}.`);
      setConfirmModeration(null);
      setDetailTarget(null);
      fetchTestimonials({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setModerating(false);
    }
  };

  const toggleFeatured = async (item) => {
    try {
      await testimonialsApi.update(item._id, { isFeatured: !item.isFeatured });
      toast.success(item.isFeatured ? 'Removed from featured.' : 'Marked as featured.');
      fetchTestimonials({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await testimonialsApi.remove(deleteTarget._id);
      toast.success('Testimonial deleted.');
      setDeleteTarget(null);
      setDetailTarget(null);
      fetchTestimonials({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = search.trim()
    ? items.filter((i) => {
        const q = search.toLowerCase();
        return (
          i.clientName.toLowerCase().includes(q) ||
          (i.clientDesignation || '').toLowerCase().includes(q) ||
          i.content.toLowerCase().includes(q) ||
          (i.relatedProject?.title || '').toLowerCase().includes(q)
        );
      })
    : items;

  const totalCount = pagination?.total ?? items.length;
  const pendingCount = items.filter((i) => i.approvalStatus === 'pending').length;
  const approvedCount = items.filter((i) => i.approvalStatus === 'approved').length;
  const featuredCount = items.filter((i) => i.isFeatured).length;
  const isFiltered = Boolean(statusFilter || search.trim());

  const clearFilters = () => {
    setStatusFilter('');
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead title="Manage Testimonials" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Client Reviews
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Testimonials Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Moderate client perspectives, link portfolio case studies, and curate featured testimonials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Testimonials layout view"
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
              onClick={() => fetchTestimonials({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh testimonials"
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
              <span>Add Testimonial</span>
            </PrimaryButton>
          </div>
        </section>

        {/* Compact Reviews Snapshot */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Testimonials Snapshot">
          {[
            { label: 'Total Reviews', value: totalCount },
            { label: 'Pending Review', value: pendingCount },
            { label: 'Approved Live', value: approvedCount },
            { label: 'Featured', value: featuredCount },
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

        {/* Filter & Search Control Bar */}
        <section
          aria-label="Filter and Search Testimonials"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Approval statuses">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === ''}
              onClick={() => {
                setStatusFilter('');
                setPage(1);
              }}
              className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                statusFilter === ''
                  ? 'bg-dark-brown text-ivory-white'
                  : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
              }`}
            >
              All Reviews
            </button>
            {STATUSES.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-dark-brown text-ivory-white'
                      : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
                  }`}
                >
                  {st}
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
              placeholder="Search client, project, quote..."
              aria-label="Search testimonials"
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

        {/* Main Content */}
        {loading ? (
          <SkeletonLoader count={4} type="table" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchTestimonials()} />
        ) : filteredItems.length === 0 ? (
          <section
            aria-label="Empty Testimonials State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching testimonials found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No client reviews match your current moderation filter or search query.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <SecondaryButton onClick={clearFilters}>Clear Filters</SecondaryButton>
                  <PrimaryButton onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Testimonial
                  </PrimaryButton>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 p-7 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-dark-brown">
                      <Quote className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Client Perspectives Moderation
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Curate Client Testimonials
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Only approved reviews appear publicly on your Homepage and Client Perspectives page.
                      Add verified testimonials or moderate feedback submitted by visitors here.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <PrimaryButton onClick={openCreate}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Testimonial
                    </PrimaryButton>
                    <Link
                      to="/testimonials"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <span>View Client Stories</span>
                      <ExternalLink className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {REVIEW_PILLARS.map((pillar) => {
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
          /* Editorial Grid View */
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2" aria-label="Testimonials Grid">
            {filteredItems.map((t) => (
              <article
                key={t._id}
                className="flex flex-col justify-between border border-sand-beige/85 bg-pure-white p-6 transition-colors hover:border-warm-brown"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                          t.approvalStatus
                        )}`}
                      >
                        {t.approvalStatus}
                      </span>
                      {t.isFeatured && (
                        <span className="rounded-sm bg-warm-brown/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-dark-brown">
                          Featured
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-warm-brown">
                      Rating: {t.rating}/5
                    </span>
                  </div>

                  <p className="font-serif text-lg italic leading-relaxed text-charcoal">
                    &ldquo;{t.content}&rdquo;
                  </p>

                  <div className="mt-5 flex items-center gap-3">
                    {t.clientImage?.url ? (
                      <img
                        src={t.clientImage.url}
                        alt={t.clientName}
                        onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                        className="h-10 w-10 rounded-full border border-sand-beige object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand-beige bg-ivory-white font-serif text-sm text-dark-brown">
                        {t.clientName?.charAt(0)?.toUpperCase() || 'C'}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-medium text-dark-brown">{t.clientName}</p>
                      {t.clientDesignation && (
                        <p className="text-xs text-charcoal/60">{t.clientDesignation}</p>
                      )}
                    </div>
                  </div>

                  {t.relatedProject?.title && (
                    <p className="mt-3.5 inline-flex items-center gap-1.5 rounded-sm border border-sand-beige/60 bg-ivory-white/60 px-2.5 py-1 text-xs text-dark-brown">
                      <Link2 className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      {t.relatedProject.title}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-sand-beige/55 pt-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmModeration({ item: t, status: 'approved' })}
                      className="inline-flex items-center gap-1 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:bg-dark-brown hover:text-ivory-white"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmModeration({ item: t, status: 'rejected' })}
                      className="inline-flex items-center gap-1 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-charcoal transition-colors hover:bg-charcoal hover:text-ivory-white"
                    >
                      <XIcon className="h-3.5 w-3.5" aria-hidden="true" /> Reject
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDetailTarget(t)}
                      title="View details"
                      aria-label={`View ${t.clientName}`}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown hover:border-warm-brown"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFeatured(t)}
                      title="Toggle featured"
                      aria-label="Toggle featured"
                      className={`rounded-sm border border-sand-beige bg-pure-white p-1.5 hover:border-warm-brown ${
                        t.isFeatured ? 'text-warm-brown' : 'text-charcoal/40'
                      }`}
                    >
                      <Star className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(t)}
                      title="Edit"
                      aria-label={`Edit ${t.clientName}`}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown hover:border-warm-brown"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(t)}
                      title="Delete"
                      aria-label={`Delete ${t.clientName}`}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          /* Table View */
          <div className="overflow-x-auto border border-sand-beige bg-pure-white">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Quote Preview</th>
                  <th className="px-5 py-3.5">Rating</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {filteredItems.map((t) => (
                  <tr key={t._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-4">
                      <p className="font-medium text-dark-brown">{t.clientName}</p>
                      <p className="text-xs text-charcoal/55">{t.clientDesignation || 'Client'}</p>
                    </td>
                    <td className="max-w-xs px-5 py-4">
                      <p className="truncate font-serif italic text-charcoal">
                        &ldquo;{t.content}&rdquo;
                      </p>
                      {t.relatedProject?.title && (
                        <p className="text-xs text-warm-brown">{t.relatedProject.title}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-dark-brown">{t.rating}/5</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${getStatusBadgeClasses(
                            t.approvalStatus
                          )}`}
                        >
                          {t.approvalStatus}
                        </span>
                        {t.isFeatured && (
                          <span className="rounded-sm bg-warm-brown/20 px-2 py-0.5 text-[10px] uppercase text-dark-brown">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(t)}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(t)}
                          className={`rounded-sm border border-sand-beige p-1.5 ${
                            t.isFeatured ? 'text-warm-brown' : 'text-charcoal/40'
                          }`}
                        >
                          <Star className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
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

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Details Modal */}
      <Modal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={`Testimonial — ${detailTarget?.clientName || ''}`}
      >
        {detailTarget && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center gap-4 border border-sand-beige bg-ivory-white/50 p-4">
              {detailTarget.clientImage?.url ? (
                <img
                  src={detailTarget.clientImage.url}
                  alt={detailTarget.clientName}
                  onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                  className="h-14 w-14 rounded-full border border-sand-beige object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-sand-beige bg-pure-white font-serif text-xl text-dark-brown">
                  {detailTarget.clientName?.charAt(0)?.toUpperCase() || 'C'}
                </div>
              )}
              <div>
                <p className="font-medium text-dark-brown">{detailTarget.clientName}</p>
                <p className="text-xs text-charcoal/65">{detailTarget.clientDesignation || 'Client'}</p>
                <p className="mt-1 text-xs text-warm-brown">
                  Rating: {detailTarget.rating}/5 &bull; Status: {detailTarget.approvalStatus} &bull;{' '}
                  {formatDate(detailTarget.createdAt)}
                </p>
              </div>
            </div>

            <blockquote className="font-serif text-xl italic leading-relaxed text-charcoal">
              &ldquo;{detailTarget.content}&rdquo;
            </blockquote>

            {detailTarget.relatedProject?.title && (
              <p className="text-xs text-dark-brown">
                Linked Portfolio Project: <strong>{detailTarget.relatedProject.title}</strong> (
                {detailTarget.relatedProject.category})
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-sand-beige/60 pt-4">
              <SecondaryButton
                onClick={() => setConfirmModeration({ item: detailTarget, status: 'rejected' })}
              >
                Reject
              </SecondaryButton>
              <PrimaryButton
                onClick={() => setConfirmModeration({ item: detailTarget, status: 'approved' })}
              >
                Approve
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Testimonial' : 'Add Testimonial'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Client Name" name="clientName" required>
              <input
                required
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Designation / Project Location" name="clientDesignation">
              <input
                value={form.clientDesignation}
                onChange={(e) => setForm({ ...form, clientDesignation: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Rating (1-5)" name="rating" required>
              <select
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className={inputBaseClasses}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Approval Status" name="approvalStatus">
              <select
                value={form.approvalStatus}
                onChange={(e) => setForm({ ...form, approvalStatus: e.target.value })}
                className={inputBaseClasses}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Linked Portfolio Project (Optional)"
              name="relatedProject"
              className="sm:col-span-2"
            >
              <select
                value={form.relatedProject}
                onChange={(e) => setForm({ ...form, relatedProject: e.target.value })}
                className={inputBaseClasses}
              >
                <option value="">No linked project</option>
                {projects.map((proj) => (
                  <option key={proj._id} value={proj._id}>
                    {proj.title} ({proj.category})
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Review Content" name="content" required>
            <textarea
              required
              minLength={10}
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className={inputBaseClasses}
            />
          </FormField>

          <MediaUploaderField
            label="Client Portrait (Optional)"
            folder="testimonials"
            mode="single-image"
            value={form.clientImage}
            onChange={(val) => setForm({ ...form, clientImage: val })}
          />

          <div className="flex items-center gap-2">
            <input
              id="tFeatured"
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="h-4 w-4 accent-dark-brown"
            />
            <label htmlFor="tFeatured" className="text-sm text-dark-brown">
              Mark as Featured Testimonial
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-sand-beige/60 pt-4">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={saving}>
              Save Testimonial
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmModeration)}
        onClose={() => setConfirmModeration(null)}
        onConfirm={executeConfirmedModeration}
        loading={moderating}
        title={
          confirmModeration?.status === 'approved'
            ? 'Approve Testimonial'
            : 'Reject Testimonial'
        }
        message={`Set "${confirmModeration?.item?.clientName}" testimonial status to ${confirmModeration?.status}? ${
          confirmModeration?.status === 'approved'
            ? 'Approved testimonials become visible on the public website.'
            : 'Rejected testimonials will remain hidden from public visitors.'
        }`}
        confirmLabel={confirmModeration?.status === 'approved' ? 'Approve' : 'Reject'}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Testimonial"
        message={`Permanently delete testimonial from "${deleteTarget?.clientName}"?`}
        confirmLabel="Delete"
      />
    </>
  );
};
