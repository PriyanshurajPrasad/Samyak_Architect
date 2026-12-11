import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUpRight,
  FileText,
  Search,
  X,
  RefreshCw,
  LayoutGrid,
  List,
  ExternalLink,
  BookOpen,
  Sparkles,
  Globe,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';
import { blogsApi } from '../../api/blogs.api';
import { JOURNAL_CATEGORIES } from '../../data/demoArticles';
import { SEOHead } from '../../components/common/SEOHead';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { Modal, ConfirmationDialog } from '../../components/common/Modal';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { MediaUploaderField } from '../../components/admin/MediaUploaderField';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage, formatDate } from '../../utils/formatters';

const EMPTY_BLOG = {
  title: '',
  slug: '',
  shortDescription: '',
  content: '',
  category: 'Architecture & Design',
  tagsText: '',
  isFeaturedTag: false,
  publicationStatus: 'draft',
  featuredImage: null,
  video: null,
  authorName: '',
  authorRole: 'Editorial Team',
  metaTitle: '',
  metaDescription: '',
  keywordsText: '',
};

const JOURNAL_PILLARS = [
  {
    code: '01',
    icon: BookOpen,
    title: 'Long-Form Formatting',
    desc: 'Supports section headings, pull quotes, inline images, and structured architectural lists.',
  },
  {
    code: '02',
    icon: Sparkles,
    title: "Editor's Selection",
    desc: 'Promote flagship essays to lead the public Journal showcase via the featured tag.',
  },
  {
    code: '03',
    icon: Globe,
    title: 'Editorial SEO & Media',
    desc: 'Attach cover visuals, embedded video essays, custom slugs, and search engine metadata.',
  },
];

export const BlogsManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BLOG);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const fetchBlogs = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const params = { page, limit: 10 };
        if (statusFilter) params.publicationStatus = statusFilter;
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        const res = await blogsApi.getAll(params);
        setBlogs(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load blog posts.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, statusFilter, debouncedSearch]
  );

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_BLOG);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    const rawTags = b.tags || [];
    const hasFeatured = rawTags.some((t) => String(t).toLowerCase() === 'featured');
    const displayTags = rawTags.filter((t) => String(t).toLowerCase() !== 'featured');

    setEditingId(b._id);
    setForm({
      title: b.title || '',
      slug: b.slug || '',
      shortDescription: b.shortDescription || '',
      content: b.content || '',
      category: b.category || 'Architecture & Design',
      tagsText: displayTags.join(', '),
      isFeaturedTag: hasFeatured,
      publicationStatus: b.publicationStatus || 'draft',
      featuredImage: b.featuredImage || null,
      video: b.video || null,
      authorName: b.author?.name || '',
      authorRole: b.author?.role || 'Editorial Team',
      metaTitle: b.seo?.metaTitle || '',
      metaDescription: b.seo?.metaDescription || '',
      keywordsText: (b.seo?.keywords || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const parsedTags = form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t && t.toLowerCase() !== 'featured');
      if (form.isFeaturedTag) {
        parsedTags.unshift('featured');
      }

      const payload = {
        title: form.title.trim(),
        shortDescription: form.shortDescription.trim(),
        content: form.content.trim(),
        category: form.category.trim(),
        tags: parsedTags,
        publicationStatus: form.publicationStatus,
        featuredImage: form.featuredImage || null,
        video: form.video || null,
        seo: {
          metaTitle: form.metaTitle.trim(),
          metaDescription: form.metaDescription.trim(),
          keywords: form.keywordsText
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
        },
      };
      if (form.slug.trim()) {
        payload.slug = form.slug.trim();
      }
      if (form.authorName.trim() || form.authorRole.trim()) {
        payload.author = {
          name: form.authorName.trim() || 'Editorial Team',
          role: form.authorRole.trim() || 'Editorial Team',
        };
      }

      if (editingId) {
        await blogsApi.update(editingId, payload);
        toast.success('Journal article updated.');
      } else {
        await blogsApi.create(payload);
        toast.success('Journal article created.');
      }
      setModalOpen(false);
      fetchBlogs({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await blogsApi.remove(deleteTarget._id);
      toast.success('Blog post deleted.');
      setDeleteTarget(null);
      fetchBlogs({ silent: true });
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const totalCount = pagination?.total ?? blogs.length;
  const publishedCount = blogs.filter((b) => b.publicationStatus === 'published').length;
  const draftCount = blogs.filter((b) => b.publicationStatus !== 'published').length;
  const featuredCount = blogs.filter((b) =>
    (b.tags || []).some((t) => String(t).toLowerCase() === 'featured')
  ).length;
  const isFiltered = Boolean(statusFilter || debouncedSearch.trim());

  const clearFilters = () => {
    setStatusFilter('');
    setSearch('');
    setPage(1);
  };

  return (
    <>
      <SEOHead title="Manage Blogs" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-5 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Editorial CMS
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Blogs Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Author architectural essays, manage draft reviews, and publish journal perspectives.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex h-10 items-center rounded-sm border border-sand-beige bg-pure-white p-1"
              role="group"
              aria-label="Articles layout view"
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
              onClick={() => fetchBlogs({ silent: true })}
              disabled={refreshing}
              aria-label="Refresh articles"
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
              <span>New Article</span>
            </PrimaryButton>
          </div>
        </section>

        {/* Compact Editorial Snapshot */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Editorial Snapshot">
          {[
            { label: 'Total Articles', value: totalCount },
            { label: 'Published Live', value: publishedCount },
            { label: 'Drafts', value: draftCount },
            { label: "Editor's Picks", value: featuredCount },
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
          aria-label="Filter and Search Articles"
          className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Publication status">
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
              All Articles
            </button>
            {['draft', 'published', 'archived'].map((st) => {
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
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search articles, slugs..."
              aria-label="Search articles"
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

        {/* Main Content */}
        {loading ? (
          <SkeletonLoader count={4} type="table" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchBlogs()} />
        ) : blogs.length === 0 ? (
          <section
            aria-label="Empty Editorial State"
            className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8"
          >
            {isFiltered ? (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-sand-beige bg-ivory-white/45 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-warm-brown">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dark-brown">
                  No matching articles found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-charcoal/65">
                  No journal essays match your current publication filter or search query.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <SecondaryButton onClick={clearFilters}>Clear Filters</SecondaryButton>
                  <PrimaryButton onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    New Article
                  </PrimaryButton>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 p-7 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-dark-brown">
                      <FileText className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Editorial Journal Ready
                    </p>
                    <h2 className="mt-1.5 font-serif text-3xl text-dark-brown">
                      Publish Studio Essays
                    </h2>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Craft thoughtful architectural essays, interior guides, and design perspectives.
                      Published entries populate The Journal with automatic reading-time and table of contents.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <PrimaryButton onClick={openCreate}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Create First Article
                    </PrimaryButton>
                    <Link
                      to="/journal"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-4 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <span>View Public Journal</span>
                      <ExternalLink className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {JOURNAL_PILLARS.map((pillar) => {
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
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Articles Grid">
            {blogs.map((b) => {
              const coverUrl = b.featuredImage?.url;
              const isFeatured = (b.tags || []).some(
                (t) => String(t).toLowerCase() === 'featured'
              );
              return (
                <article
                  key={b._id}
                  className="group flex flex-col justify-between overflow-hidden border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-sand-beige/60 bg-ivory-white">
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={b.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-charcoal/40">
                          <FileText className="h-8 w-8 text-warm-brown/60" aria-hidden="true" />
                          <span className="text-[10px] uppercase tracking-[0.18em]">
                            No Cover Visual
                          </span>
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span
                          className={`rounded-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${
                            b.publicationStatus === 'published'
                              ? 'bg-dark-brown text-ivory-white'
                              : 'border border-sand-beige bg-pure-white/95 text-charcoal'
                          }`}
                        >
                          {b.publicationStatus}
                        </span>
                        {isFeatured && (
                          <span className="rounded-sm bg-warm-brown px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-pure-white">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5">
                      <span className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-warm-brown">
                        {b.category}
                      </span>
                      <h2 className="mt-1 line-clamp-2 font-serif text-xl text-dark-brown">
                        {b.title}
                      </h2>
                      <p className="mt-1 truncate text-xs text-charcoal/50">/{b.slug}</p>
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-charcoal/70">
                        {b.shortDescription}
                      </p>

                      <div className="mt-4 flex items-center gap-2 border-t border-sand-beige/45 pt-3 text-xs text-charcoal/65">
                        <Calendar className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                        <span>{formatDate(b.publishedAt || b.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-sand-beige/60 bg-ivory-white/35 px-5 py-3">
                    <div>
                      {b.publicationStatus === 'published' && (
                        <a
                          href={`/journal/${b.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown hover:text-warm-brown"
                        >
                          <span>View Live</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        aria-label={`Edit ${b.title}`}
                        className="inline-flex items-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                      >
                        <Pencil className="h-3 w-3 text-warm-brown" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        aria-label={`Delete ${b.title}`}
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
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-sand-beige bg-ivory-white/70 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown">
                <tr>
                  <th className="px-5 py-3.5">Title</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-beige/45">
                {blogs.map((b) => (
                  <tr key={b._id} className="transition-colors hover:bg-ivory-white/35">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-16 shrink-0 overflow-hidden rounded-sm border border-sand-beige bg-ivory-white">
                          {b.featuredImage?.url ? (
                            <img
                              src={b.featuredImage.url}
                              alt={b.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-warm-brown/60">
                              <FileText className="h-4 w-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-dark-brown">{b.title}</p>
                          <p className="truncate text-xs text-charcoal/55">/{b.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs uppercase tracking-[0.12em] text-charcoal/80">
                      {b.category}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-sm px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                          b.publicationStatus === 'published'
                            ? 'bg-dark-brown text-ivory-white'
                            : 'border border-sand-beige bg-ivory-white text-charcoal'
                        }`}
                      >
                        {b.publicationStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-charcoal/70">
                      {formatDate(b.publishedAt || b.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        {b.publicationStatus === 'published' && (
                          <a
                            href={`/journal/${b.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${b.title} live`}
                            className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          aria-label={`Edit ${b.title}`}
                          className="rounded-sm border border-sand-beige p-1.5 text-dark-brown hover:border-warm-brown"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(b)}
                          aria-label={`Delete ${b.title}`}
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
        title={editingId ? 'Edit Article' : 'Create Article'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Article Title" name="title" required className="sm:col-span-2">
              <input
                required
                minLength={5}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Custom URL Slug (Optional)" name="slug" className="sm:col-span-2">
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-title-if-blank"
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Category" name="category" required>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputBaseClasses}
              >
                {!JOURNAL_CATEGORIES.includes(form.category) && form.category && (
                  <option value={form.category}>{form.category}</option>
                )}
                {JOURNAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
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
                <option value="archived">Archived</option>
              </select>
            </FormField>

            <FormField label="Author Name" name="authorName">
              <input
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                placeholder="e.g., Studio Editorial Desk"
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Author Role" name="authorRole">
              <input
                value={form.authorRole}
                onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
                placeholder="Editorial Team"
                className={inputBaseClasses}
              />
            </FormField>

            <FormField label="Tags (comma-separated)" name="tagsText" className="sm:col-span-2">
              <input
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="sustainable, interior, courtyard"
                className={inputBaseClasses}
              />
              <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-dark-brown">
                <input
                  type="checkbox"
                  checked={form.isFeaturedTag}
                  onChange={(e) => setForm({ ...form, isFeaturedTag: e.target.checked })}
                  className="h-4 w-4 rounded-sm border-sand-beige text-dark-brown focus:ring-warm-brown"
                />
                <span>Prioritize as Editor&apos;s Selection (adds &ldquo;featured&rdquo; tag)</span>
              </label>
            </FormField>

            <FormField label="Short Description / Excerpt" name="shortDescription" required className="sm:col-span-2">
              <textarea
                required
                rows={2}
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className={inputBaseClasses}
              />
            </FormField>

            <FormField
              label="Article Content (supports ## Headings, > Quotes, - Bullets, 1. Lists, ![alt|caption](url))"
              name="content"
              required
              className="sm:col-span-2"
            >
              <textarea
                required
                rows={8}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="## Spatial Vision&#10;&#10;Write editorial paragraphs here..."
                className={inputBaseClasses}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-sand-beige/60 pt-4 sm:grid-cols-2">
            <FormField label="SEO Meta Title" name="metaTitle">
              <input
                maxLength={160}
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                placeholder="Custom search engine title"
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="SEO Keywords (comma-separated)" name="keywordsText">
              <input
                value={form.keywordsText}
                onChange={(e) => setForm({ ...form, keywordsText: e.target.value })}
                placeholder="modern villa, architecture trends"
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="SEO Meta Description" name="metaDescription" className="sm:col-span-2">
              <textarea
                rows={2}
                maxLength={320}
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                placeholder="Concise search snippet summary"
                className={inputBaseClasses}
              />
            </FormField>
          </div>

          <div className="space-y-4 border-t border-sand-beige/60 pt-4">
            <MediaUploaderField
              label="Featured Image"
              folder="blogs"
              mode="single-image"
              value={form.featuredImage}
              onChange={(val) => setForm({ ...form, featuredImage: val })}
            />
            <MediaUploaderField
              label="Optional Video"
              folder="blogs"
              mode="single-video"
              value={form.video}
              onChange={(val) => setForm({ ...form, video: val })}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-sand-beige/60 pt-4">
            <SecondaryButton onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={saving}>
              {editingId ? 'Save Article' : 'Create Article'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Article"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </>
  );
};
