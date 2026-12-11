import { useState, useEffect, useCallback } from 'react';
import {
  Copy,
  Trash2,
  Film,
  Image as ImageIcon,
  FolderOpen,
  CloudUpload,
  Check,
  ExternalLink,
  HardDrive,
  RefreshCw,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { uploadsApi } from '../../api/uploads.api';
import { SEOHead } from '../../components/common/SEOHead';
import { MediaUploaderField } from '../../components/admin/MediaUploaderField';
import { Pagination } from '../../components/common/PaginationAndFilter';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { FormField, inputBaseClasses } from '../../components/common/FormField';
import { Modal, ConfirmationDialog } from '../../components/common/Modal';
import { SkeletonLoader, ErrorState } from '../../components/common/FeedbackStates';
import { useDebounce } from '../../hooks/useDebounce';
import { extractApiErrorMessage } from '../../utils/formatters';
import { handleImageFallback, INLINE_SVG_FALLBACK } from '../../utils/mediaFallbacks';

const FOLDERS = ['projects', 'services', 'blogs', 'testimonials', 'bookings', 'settings', 'other'];

const STORAGE_PILLARS = [
  {
    code: '01',
    icon: ImageIcon,
    title: 'Architectural Photography',
    desc: 'JPG, PNG, WebP, or AVIF up to 15 images per batch for portfolio elevations and galleries.',
  },
  {
    code: '02',
    icon: Film,
    title: 'Walkthrough Reels',
    desc: 'High-definition MP4, WebM, or QuickTime architectural walkthroughs stored on Cloudinary.',
  },
  {
    code: '03',
    icon: HardDrive,
    title: 'MongoDB Metadata Catalog',
    desc: 'Every uploaded asset URL, folder, size, and alt-text is persisted in MongoDB.',
  },
];

export const MediaManagement = () => {
  const [folder, setFolder] = useState('projects');
  const [assets, setAssets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [typeFilter, setTypeFilter] = useState('all');
  const [libraryFolderFilter, setLibraryFolderFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ fileName: '', altText: '' });
  const [savingMeta, setSavingMeta] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const fetchMediaLibrary = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const params = { page, limit: 18 };
        if (libraryFolderFilter) params.folder = libraryFolderFilter;
        if (typeFilter !== 'all') params.resourceType = typeFilter;
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

        const res = await uploadsApi.getAll(params);
        setAssets(res.data || []);
        setPagination(res.pagination || null);
      } catch (err) {
        setError(extractApiErrorMessage(err, 'Unable to load media library.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, libraryFolderFilter, typeFilter, debouncedSearch]
  );

  useEffect(() => {
    fetchMediaLibrary();
  }, [fetchMediaLibrary]);

  const handleUploadedBatch = () => {
    setPage(1);
    fetchMediaLibrary({ silent: true });
  };

  const handleUploadedSingle = () => {
    setPage(1);
    fetchMediaLibrary({ silent: true });
  };

  const openEditModal = (asset) => {
    setEditTarget(asset);
    setEditForm({
      fileName: asset.fileName || '',
      altText: asset.altText || '',
    });
  };

  const handleSaveMetadata = async (e) => {
    e.preventDefault();
    if (!editTarget?._id || savingMeta) return;
    setSavingMeta(true);
    try {
      const res = await uploadsApi.updateMetadata(editTarget._id, editForm);
      const updated = res.data;
      setAssets((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      toast.success('Media metadata saved to MongoDB.');
      setEditTarget(null);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update media metadata.'));
    } finally {
      setSavingMeta(false);
    }
  };

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Cloudinary URL copied to clipboard.');
    } catch {
      toast.error('Clipboard permission unavailable.');
    }
  };

  const handleDeleteAsset = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await uploadsApi.deleteMedia(deleteTarget.publicId, deleteTarget.resourceType || 'image');
      setAssets((prev) => prev.filter((a) => a.publicId !== deleteTarget.publicId));
      toast.success('Asset deleted from Cloudinary and MongoDB.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to delete asset.'));
    } finally {
      setDeleting(false);
    }
  };

  const imageCount = assets.filter((a) => a.resourceType !== 'video').length;
  const videoCount = assets.filter((a) => a.resourceType === 'video').length;
  const totalCount = pagination?.total ?? assets.length;

  return (
    <>
      <SEOHead title="Media Library" />
      <div className="space-y-6">
        {/* Editorial Page Header */}
        <section className="flex flex-col gap-4 border-b border-sand-beige/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-warm-brown" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-warm-brown">
                Cloudinary &amp; MongoDB Storage
              </p>
            </div>
            <h1 className="mt-2 font-serif text-3xl text-dark-brown sm:text-[2.35rem]">
              Media Management
            </h1>
            <p className="mt-1.5 text-sm text-charcoal/65">
              Upload architectural imagery and walkthrough reels into structured Cloudinary asset folders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 py-2 text-xs text-dark-brown">
              <FolderOpen className="h-4 w-4 text-warm-brown" aria-hidden="true" />
              <span className="uppercase tracking-[0.14em] text-charcoal/60">Destination:</span>
              <span className="font-medium uppercase tracking-[0.14em] text-dark-brown">/{folder}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchMediaLibrary({ silent: true })}
              disabled={refreshing}
              className="inline-flex h-9 items-center gap-2 rounded-sm border border-sand-beige bg-pure-white px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] text-dark-brown transition hover:border-warm-brown disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-warm-brown ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </section>

        {/* Media Library Snapshot */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Media Library Snapshot">
          {[
            { label: 'Total Stored Assets', value: totalCount },
            { label: 'Images (Page)', value: imageCount },
            { label: 'Videos (Page)', value: videoCount },
            { label: 'Target Folders', value: FOLDERS.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-2 border border-sand-beige/85 bg-pure-white px-4 py-3"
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

        {/* Folder Selector & Upload Studio */}
        <section
          aria-label="Upload Media Studio"
          className="space-y-6 border border-sand-beige/85 bg-pure-white p-5 sm:p-7"
        >
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-warm-brown">
              01 &middot; Target Cloudinary Folder
            </p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Cloudinary folder">
              {FOLDERS.map((f) => {
                const selected = folder === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setFolder(f)}
                    className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                      selected
                        ? 'bg-dark-brown text-ivory-white'
                        : 'border border-sand-beige/80 bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown hover:text-dark-brown'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3 text-sand-beige" aria-hidden="true" />}
                    <span>{f}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 border-t border-sand-beige/55 pt-6 md:grid-cols-2">
            <div className="rounded-sm border border-sand-beige/70 bg-ivory-white/35 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-warm-brown">
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>02 &middot; Batch Image Upload</span>
              </div>
              <MediaUploaderField
                label="Upload Multiple Images"
                folder={folder}
                mode="multiple-images"
                value={[]}
                onChange={handleUploadedBatch}
                helperText="JPG, PNG, WebP, or AVIF (up to 15 files)."
              />
            </div>

            <div className="rounded-sm border border-sand-beige/70 bg-ivory-white/35 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-warm-brown">
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>03 &middot; Walkthrough Video</span>
              </div>
              <MediaUploaderField
                label="Upload Architectural Video"
                folder={folder}
                mode="single-video"
                value={null}
                onChange={handleUploadedSingle}
                helperText="MP4, WebM, or QuickTime video."
              />
            </div>
          </div>
        </section>

        {/* Persisted Media Library */}
        <section aria-label="Media Library" className="space-y-4">
          <div className="flex flex-col gap-3 border border-sand-beige/85 bg-pure-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter media type">
              {[
                { key: 'all', label: 'All Assets' },
                { key: 'image', label: 'Images' },
                { key: 'video', label: 'Videos' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={typeFilter === tab.key}
                  onClick={() => {
                    setTypeFilter(tab.key);
                    setPage(1);
                  }}
                  className={`rounded-sm px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    typeFilter === tab.key
                      ? 'bg-dark-brown text-ivory-white'
                      : 'border border-sand-beige bg-ivory-white/40 text-charcoal/80 hover:border-warm-brown'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <select
                aria-label="Filter by folder"
                value={libraryFolderFilter}
                onChange={(e) => {
                  setLibraryFolderFilter(e.target.value);
                  setPage(1);
                }}
                className="ml-1 rounded-sm border border-sand-beige bg-pure-white px-2.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-dark-brown focus:border-warm-brown focus:outline-none"
              >
                <option value="">All Folders</option>
                {FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    /{f}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-warm-brown" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search file or alt text..."
                className="w-full rounded-sm border border-sand-beige bg-ivory-white/40 py-1.5 pl-9 pr-8 text-xs text-charcoal focus:border-warm-brown focus:bg-pure-white focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal/50 hover:text-dark-brown"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <SkeletonLoader count={6} type="card" />
          ) : error ? (
            <ErrorState message={error} onRetry={() => fetchMediaLibrary()} />
          ) : assets.length === 0 ? (
            <div className="border border-sand-beige/85 bg-pure-white p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 p-7 sm:p-8 lg:col-span-7">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-beige bg-pure-white text-dark-brown">
                      <CloudUpload className="h-5 w-5 text-warm-brown" aria-hidden="true" />
                    </span>
                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-warm-brown">
                      Media Library Standby
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl text-dark-brown">
                      No Persisted Assets Found
                    </h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-charcoal/70">
                      Choose a destination folder above and upload architectural photography or walkthrough
                      videos. Every upload is saved to MongoDB for reuse across projects and articles.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  {STORAGE_PILLARS.map((pillar) => {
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
                            <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-dark-brown">
                              {pillar.title}
                            </h4>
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
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {assets.map((asset) => (
                <article
                  key={asset._id || asset.publicId}
                  className="group flex flex-col justify-between overflow-hidden border border-sand-beige/85 bg-pure-white transition-colors hover:border-warm-brown"
                >
                  <div>
                    <div className="relative aspect-video overflow-hidden border-b border-sand-beige/60 bg-ivory-white">
                      {asset.resourceType === 'video' ? (
                        <div className="flex h-full items-center justify-center bg-charcoal text-ivory-white">
                          <Film className="h-8 w-8 text-sand-beige" aria-hidden="true" />
                        </div>
                      ) : (
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.fileName || asset.publicId}
                          onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                      <span className="absolute left-3 top-3 rounded-sm bg-dark-brown/90 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ivory-white">
                        {asset.resourceType}
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="truncate text-xs font-medium text-dark-brown">
                        {asset.fileName || asset.publicId}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-charcoal/65">
                        {asset.altText ? `Alt: ${asset.altText}` : 'No alt description'}
                      </p>
                      <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-warm-brown">
                        {asset.format || 'auto'} {asset.bytes ? `• ${Math.round(asset.bytes / 1024)} KB` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-sand-beige/60 bg-ivory-white/35 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => copyUrl(asset.url)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-sand-beige bg-pure-white px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <Copy className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      Copy URL
                    </button>
                    {asset._id && (
                      <button
                        type="button"
                        onClick={() => openEditModal(asset)}
                        aria-label={`Edit metadata for ${asset.fileName || asset.publicId}`}
                        className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-warm-brown"
                      >
                        <Pencil className="h-3.5 w-3.5 text-warm-brown" aria-hidden="true" />
                      </button>
                    )}
                    <a
                      href={asset.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open original asset"
                      aria-label={`Open ${asset.publicId}`}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-warm-brown"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      aria-label={`Delete ${asset.publicId}`}
                      className="rounded-sm border border-sand-beige bg-pure-white p-1.5 text-dark-brown transition-colors hover:border-dark-brown hover:bg-dark-brown hover:text-ivory-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <Pagination pagination={pagination} onPageChange={setPage} />
        </section>
      </div>

      {/* Edit Metadata Modal */}
      <Modal
        isOpen={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Media Metadata"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveMetadata} className="space-y-4">
          <FormField label="Display File Name" name="fileName">
            <input
              id="fileName"
              value={editForm.fileName}
              onChange={(e) => setEditForm({ ...editForm, fileName: e.target.value })}
              placeholder="courtyard-elevation.jpg"
              className={inputBaseClasses}
            />
          </FormField>

          <FormField label="Accessibility Alt Text" name="altText">
            <textarea
              id="altText"
              rows={3}
              value={editForm.altText}
              onChange={(e) => setEditForm({ ...editForm, altText: e.target.value })}
              placeholder="Describe architectural context for accessibility & SEO..."
              className={inputBaseClasses}
            />
          </FormField>

          <div className="flex justify-end gap-3 border-t border-sand-beige/60 pt-4">
            <SecondaryButton type="button" onClick={() => setEditTarget(null)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={savingMeta}>
              Save Metadata
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteAsset}
        loading={deleting}
        title="Delete Cloudinary Asset"
        message={`Permanently delete "${deleteTarget?.fileName || deleteTarget?.publicId}" from Cloudinary and MongoDB?`}
        confirmLabel="Delete Asset"
      />
    </>
  );
};
