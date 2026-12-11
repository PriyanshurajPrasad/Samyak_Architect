import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Building2,
  Search,
  X,
  LayoutGrid,
  List,
  RefreshCw,
  MapPin,
  Maximize2,
  Calendar,
  ExternalLink,
  Layers,
  Image as ImageIcon,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { projectsApi } from '../../api/projects.api';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { Modal, ConfirmationDialog } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { MediaUploaderField } from '../../components/admin/MediaUploaderField';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage } from '../../utils/formatters';

const CATEGORIES = ['Residential', 'Commercial', 'Interior', 'Exterior'];

const EMPTY_FORM = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  category: 'Residential',
  location: '',
  areaSqFt: '',
  completionYear: new Date().getFullYear(),
  projectStatus: 'completed',
  publicationStatus: 'draft',
  isFeatured: false,
  coverImage: null,
  galleryImages: [],
  videos: [],
  beforeImages: [],
  afterImages: [],
  architecturalStyle: '',
  structuralSystem: '',
  materialsUsedText: '',
  floors: '',
  durationMonths: '',
  sustainabilityText: '',
  clientSector: '',
  metaTitle: '',
  metaDescription: '',
};

const PORTFOLIO_PILLARS = [
  {
    code: '01',
    icon: ImageIcon,
    title: 'Cover & Gallery Media',
    desc: 'High-resolution photography, curated elevations, and walkthrough video reels.',
  },
  {
    code: '02',
    icon: Layers,
    title: 'Before & After Studies',
    desc: 'Interactive comparison frames highlighting spatial renovation transformations.',
  },
  {
    code: '03',
    icon: SlidersHorizontal,
    title: 'Specifications & SEO',
    desc: 'Area sq. ft., completion timeline, materials palette, and clean URL slugs.',
  },
];

export const ProjectsManagement = () => {
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const fetchProjects = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const params = { page, limit: 10 };
        if (category) params.category = category;
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        const res = await projectsApi.getAll(params);
        setProjects(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load projects.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, category, debouncedSearch]
  );

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title || '',
      shortDescription: p.shortDescription || '',
      fullDescription: p.fullDescription || '',
      category: p.category || 'Residential',
      location: p.location || '',
      areaSqFt: p.areaSqFt ?? '',
      completionYear: p.completionYear ?? '',
      projectStatus: p.projectStatus || 'completed',
      publicationStatus: p.publicationStatus || 'draft',
      isFeatured: Boolean(p.isFeatured),
      coverImage: p.coverImage || null,
      galleryImages: p.galleryImages || [],
      videos: p.videos || [],
      beforeImages: p.beforeImages || [],
      afterImages: p.afterImages || [],
      architecturalStyle: p.specifications?.architecturalStyle || '',
      structuralSystem: p.specifications?.structuralSystem || '',
      materialsUsedText: (p.specifications?.materialsUsed || []).join(', '),
      floors: p.specifications?.floors ?? '',
      durationMonths: p.specifications?.durationMonths ?? '',
      sustainabilityText: (p.specifications?.sustainabilityFeatures || []).join(', '),
      clientSector: p.specifications?.clientSector || '',
      metaTitle: p.seo?.metaTitle || '',
      metaDescription: p.seo?.metaDescription || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        shortDescription: form.shortDescription.trim(),
        fullDescription: form.fullDescription.trim(),
        category: form.category,
        location: form.location.trim(),
        areaSqFt: Number(form.areaSqFt),
        completionYear: form.completionYear ? Number(form.completionYear) : undefined,
        projectStatus: form.projectStatus,
        publicationStatus: form.publicationStatus,
        isFeatured: Boolean(form.isFeatured),
        coverImage: form.coverImage || null,
        galleryImages: form.galleryImages || [],
        videos: form.videos || [],
        beforeImages: form.beforeImages || [],
        afterImages: form.afterImages || [],
        specifications: {
          architecturalStyle: form.architecturalStyle.trim(),
          structuralSystem: form.structuralSystem.trim(),
          materialsUsed: form.materialsUsedText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          floors: form.floors !== '' ? Number(form.floors) : undefined,
          durationMonths: form.durationMonths !== '' ? Number(form.durationMonths) : undefined,
          sustainabilityFeatures: form.sustainabilityText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          clientSector: form.clientSector.trim(),
        },
        seo: {
          metaTitle: form.metaTitle.trim(),
          metaDescription: form.metaDescription.trim(),
        },
      };

      if (editingId) {
        await projectsApi.update(editingId, payload);
        toast.success('Project updated successfully.');
      } else {
        await projectsApi.create(payload);
        toast.success('Project created successfully.');
      }

      setModalOpen(false);
      fetchProjects({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save project.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (project) => {
    const nextStatus = project.publicationStatus === 'published' ? 'draft' : 'published';
    try {
      await projectsApi.update(project._id, { publicationStatus: nextStatus });
      toast.success(`Project marked as ${nextStatus}.`);
      fetchProjects({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const toggleFeatured = async (project) => {
    try {
      await projectsApi.update(project._id, { isFeatured: !project.isFeatured });
      toast.success(project.isFeatured ? 'Removed from featured.' : 'Marked as featured.');
      fetchProjects({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await projectsApi.remove(deleteTarget._id);
      toast.success('Project and associated media deleted.');
      setDeleteTarget(null);
      fetchProjects({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  };

  const totalCount = pagination?.total ?? projects.length;
  const publishedCount = projects.filter((p) => p.publicationStatus === 'published').length;
  const draftCount = projects.filter((p) => p.publicationStatus !== 'published').length;
  const featuredCount = projects.filter((p) => p.isFeatured).length;
  const isFiltered = Boolean(category || debouncedSearch.trim());

  const clearFilters = () => {
    setCategory('');
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead title="Manage Projects" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Portfolio CMS
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Projects Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Organize residential, commercial, interior, and exterior architectural works for publication.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Mode Toggle */}
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Project layout view"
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
              onClick={() => fetchProjects({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh projects"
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
              <span>Add Project</span>
            </PrimaryButton>
          </div>
        </section>

        {/* Compact Portfolio Snapshot Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Portfolio Snapshot">
          {[
            { label: 'Total Projects', value: totalCount },
            { label: 'Published Live', value: publishedCount },
            { label: 'Draft Works', value: draftCount },
            { label: 'Featured Works', value: featuredCount },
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
          aria-label="Filter and Search Projects"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Project categories">
            <button
              type="button"
              role="tab"
              aria-selected={category === ''}
              onClick={() => {
                setCategory('');
                setPage(1);
              }}
              className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                category === ''
                  ? 'bg-dark-brown text-ivory-white'
                  : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
              }`}
            >
              All Works
            </button>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-dark-brown text-ivory-white'
                      : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
                  }`}
                >
                  {cat}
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
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, location, slug..."
              aria-label="Search projects"
              className="h-10 w-full rounded-sm border border-sand-beige bg-ivory-white/30 pl-10 pr-9 text-sm text-charcoal placeholder:text-charcoal/45 focus:border-dark-brown focus:bg-pure-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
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
          <SkeletonLoader count={5} type="table" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchProjects()} />
        ) : projects.length === 0 ? (
          <section
            aria-label="Empty Portfolio State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching projects found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No works match your current filter or search criteria. Reset filters to view all projects.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <SecondaryButton onClick={clearFilters}>Clear Filters</SecondaryButton>
                  <PrimaryButton onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Project
                  </PrimaryButton>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Blueprint CTA */}
                <div className="flex flex-col justify-between rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 p-7 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-dark-brown">
                      <Building2 className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Portfolio Repository Ready
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Begin Your Architectural Portfolio
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Publish real completed projects, elevations, and design commissions. Once created
                      and published, works immediately replace concept previews on the public website.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <PrimaryButton onClick={openCreate}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Create First Project
                    </PrimaryButton>
                    <Link
                      to="/portfolio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <span>View Public Portfolio</span>
                      <ExternalLink className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Right Blueprint Capabilities Index */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {PORTFOLIO_PILLARS.map((pillar) => {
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
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Projects Grid">
            {projects.map((p) => {
              const coverUrl = p.coverImage?.url;
              return (
                <article
                  key={p._id}
                  className="group flex flex-col justify-between overflow-hidden border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
                >
                  <div>
                    {/* Cover Thumbnail */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-sand-beige/60 bg-ivory-white">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-charcoal/40">
                          <Building2 className="h-8 w-8 text-warm-brown/60" aria-hidden="true" />
                          <span className="text-[10px] uppercase tracking-[0.18em]">
                            No Cover Image
                          </span>
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${
                            p.publicationStatus === 'published'
                              ? 'bg-dark-brown text-ivory-white'
                              : 'border border-sand-beige bg-pure-white/95 text-charcoal'
                          }`}
                        >
                          {p.publicationStatus}
                        </span>
                        {p.isFeatured && (
                          <span className="rounded-sm bg-warm-brown px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-pure-white">
                            Featured
                          </span>
                        )}
                      </div>

                      <span className="absolute right-3 top-3 rounded-sm border border-sand-beige/70 bg-pure-white/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-dark-brown">
                        {p.category}
                      </span>
                    </div>

                    {/* Card Details */}
                    <div className="p-5">
                      <h2 className="line-clamp-1 font-serif text-xl text-dark-brown">{p.title}</h2>
                      <p className="mt-0.5 truncate text-xs text-charcoal/50">/{p.slug}</p>
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-charcoal/70">
                        {p.shortDescription}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-sand-beige/45 pt-3 text-xs text-charcoal/70">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                          {p.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Maximize2 className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                          {Number(p.areaSqFt).toLocaleString()} sq ft
                        </span>
                        {p.completionYear && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                            {p.completionYear}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between border-t border-sand-beige/60 bg-ivory-white/35 px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        title={p.isFeatured ? 'Remove featured flag' : 'Mark as featured'}
                        aria-label={p.isFeatured ? 'Remove featured flag' : 'Mark as featured'}
                        className={`rounded-sm border border-sand-beige bg-pure-white p-1.5 transition-colors hover:border-warm-brown ${
                          p.isFeatured ? 'text-warm-brown' : 'text-charcoal/45'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePublish(p)}
                        title={
                          p.publicationStatus === 'published'
                            ? 'Switch to draft'
                            : 'Publish to portfolio'
                        }
                        aria-label="Toggle publication status"
                        className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-warm-brown"
                      >
                        {p.publicationStatus === 'published' ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.title}`}
                        className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                      >
                        <Pencil className="h-3 w-3 text-warm-brown" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        title="Delete project"
                        aria-label={`Delete ${p.title}`}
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
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Area</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {projects.map((p) => (
                  <tr key={p._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-16 shrink-0 overflow-hidden rounded-sm border border-sand-beige bg-ivory-white">
                          {p.coverImage?.url ? (
                            <img
                              src={p.coverImage.url}
                              alt={p.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-warm-brown/60">
                              <Building2 className="h-4 w-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-dark-brown">{p.title}</p>
                          <p className="truncate text-xs text-charcoal/55">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs uppercase tracking-[0.12em] text-charcoal/80">
                      {p.category}
                    </td>
                    <td className="px-5 py-3.5 text-charcoal/80">{p.location}</td>
                    <td className="px-5 py-3.5 tabular-nums text-charcoal/80">
                      {Number(p.areaSqFt).toLocaleString()} sq ft
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                            p.publicationStatus === 'published'
                              ? 'bg-dark-brown text-ivory-white'
                              : 'border border-sand-beige bg-ivory-white text-charcoal'
                          }`}
                        >
                          {p.publicationStatus}
                        </span>
                        {p.isFeatured && (
                          <span className="rounded-sm bg-warm-brown/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-dark-brown">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(p)}
                          title="Toggle featured"
                          aria-label="Toggle featured"
                          className={`rounded-sm border border-sand-beige p-1.5 hover:border-warm-brown ${
                            p.isFeatured ? 'text-warm-brown' : 'text-charcoal/45'
                          }`}
                        >
                          <Star className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => togglePublish(p)}
                          title="Toggle publish status"
                          aria-label="Toggle publish status"
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          {p.publicationStatus === 'published' ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          title="Edit project"
                          aria-label="Edit project"
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete project"
                          aria-label="Delete project"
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

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Project' : 'Create New Project'}
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FormField label="Project Title" name="title" required className="sm:col-span-2">
              <input
                required
                minLength={3}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Category" name="category" required>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputBaseClasses}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Location" name="location" required>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, State"
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Area (Sq Ft)" name="areaSqFt" required>
              <input
                required
                type="number"
                min={1}
                value={form.areaSqFt}
                onChange={(e) => setForm({ ...form, areaSqFt: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Completion Year" name="completionYear">
              <input
                type="number"
                min={1900}
                max={2100}
                value={form.completionYear}
                onChange={(e) => setForm({ ...form, completionYear: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Project Status" name="projectStatus">
              <select
                value={form.projectStatus}
                onChange={(e) => setForm({ ...form, projectStatus: e.target.value })}
                className={inputBaseClasses}
              >
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </FormField>

            <FormField label="Publication Status" name="publicationStatus">
              <select
                value={form.publicationStatus}
                onChange={(e) => setForm({ ...form, publicationStatus: e.target.value })}
                className={inputBaseClasses}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </FormField>

            <div className="flex items-center gap-3 sm:col-span-2">
              <input
                id="isFeatured"
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="h-4 w-4 accent-dark-brown"
              />
              <label htmlFor="isFeatured" className="text-sm text-dark-brown">
                Feature this project on the Homepage
              </label>
            </div>

            <FormField
              label="Short Description"
              name="shortDescription"
              required
              className="sm:col-span-2"
            >
              <textarea
                required
                rows={2}
                maxLength={400}
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField
              label="Full Description"
              name="fullDescription"
              required
              className="sm:col-span-2"
            >
              <textarea
                required
                rows={4}
                value={form.fullDescription}
                onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
          </div>

          {/* Media Uploaders */}
          <div className="space-y-5 border-t border-sand-beige/60 pt-5">
            <h4 className="font-serif text-xl text-dark-brown">Media Assets</h4>
            <MediaUploaderField
              label="Cover Image"
              folder="projects"
              mode="single-image"
              value={form.coverImage}
              onChange={(val) => setForm({ ...form, coverImage: val })}
            />
            <MediaUploaderField
              label="Gallery Images"
              folder="projects"
              mode="multiple-images"
              value={form.galleryImages}
              onChange={(val) => setForm({ ...form, galleryImages: val })}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <MediaUploaderField
                label="Before Images (Renovation)"
                folder="projects"
                mode="multiple-images"
                value={form.beforeImages}
                onChange={(val) => setForm({ ...form, beforeImages: val })}
              />
              <MediaUploaderField
                label="After Images (Renovation)"
                folder="projects"
                mode="multiple-images"
                value={form.afterImages}
                onChange={(val) => setForm({ ...form, afterImages: val })}
              />
            </div>
            <MediaUploaderField
              label="Project Walkthrough Video"
              folder="projects"
              mode="single-video"
              value={form.videos?.[0] || null}
              onChange={(val) => setForm({ ...form, videos: val ? [val] : [] })}
            />
          </div>

          {/* Specifications */}
          <div className="grid grid-cols-1 gap-5 border-t border-sand-beige/60 pt-5 sm:grid-cols-2">
            <h4 className="font-serif text-xl text-dark-brown sm:col-span-2">
              Architectural Specifications
            </h4>
            <FormField label="Architectural Style" name="architecturalStyle">
              <input
                value={form.architecturalStyle}
                onChange={(e) => setForm({ ...form, architecturalStyle: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Structural System" name="structuralSystem">
              <input
                value={form.structuralSystem}
                onChange={(e) => setForm({ ...form, structuralSystem: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Floors" name="floors">
              <input
                type="number"
                min={0}
                value={form.floors}
                onChange={(e) => setForm({ ...form, floors: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Duration (Months)" name="durationMonths">
              <input
                type="number"
                min={0}
                value={form.durationMonths}
                onChange={(e) => setForm({ ...form, durationMonths: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField
              label="Materials Used (comma-separated)"
              name="materialsUsedText"
              className="sm:col-span-2"
            >
              <input
                value={form.materialsUsedText}
                onChange={(e) => setForm({ ...form, materialsUsedText: e.target.value })}
                placeholder="Exposed concrete, Teak timber, Limestone"
                className={inputBaseClasses}
              />
            </FormField>
            <FormField
              label="Sustainability Features (comma-separated)"
              name="sustainabilityText"
              className="sm:col-span-2"
            >
              <input
                value={form.sustainabilityText}
                onChange={(e) => setForm({ ...form, sustainabilityText: e.target.value })}
                placeholder="Rainwater harvesting, Solar shading, Cross ventilation"
                className={inputBaseClasses}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-3 border-t border-sand-beige/60 pt-5">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={saving}>
              {editingId ? 'Save Changes' : 'Create Project'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Project"
        message={`Delete "${deleteTarget?.title}"? Associated Cloudinary media assets will also be removed.`}
        confirmLabel="Delete Project"
      />
    </>
  );
};
