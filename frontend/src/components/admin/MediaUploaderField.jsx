import { useState } from 'react';
import { Upload, Trash2, Loader2, Film } from 'lucide-react';
import { toast } from 'sonner';
import { uploadsApi } from '../../api/uploads.api';
import { extractApiErrorMessage } from '../../utils/formatters';
import { handleImageFallback, INLINE_SVG_FALLBACK } from '../../utils/mediaFallbacks';

/**
 * Reusable Cloudinary media uploader supporting single image, single video, or multiple images.
 */
export const MediaUploaderField = ({
  label,
  folder = 'other',
  mode = 'single-image', // 'single-image' | 'multiple-images' | 'single-video'
  value,
  onChange,
  helperText,
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    setProgress(0);

    const onProgress = (evt) => {
      if (evt.total) {
        setProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    };

    try {
      if (mode === 'single-image') {
        const res = await uploadsApi.uploadImage(files[0], folder, onProgress);
        onChange(res.data);
        toast.success('Image uploaded to Cloudinary.');
      } else if (mode === 'single-video') {
        const res = await uploadsApi.uploadVideo(files[0], folder, onProgress);
        onChange(res.data);
        toast.success('Video uploaded to Cloudinary.');
      } else {
        const res = await uploadsApi.uploadMultipleImages(files, folder, onProgress);
        const current = Array.isArray(value) ? value : [];
        onChange([...current, ...(res.data || [])]);
        toast.success(`${res.data?.length || files.length} image(s) uploaded.`);
      }
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Media upload failed.'));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleRemoveSingle = async () => {
    if (value?.publicId) {
      try {
        await uploadsApi.deleteMedia(
          value.publicId,
          mode === 'single-video' ? 'video' : 'image'
        );
      } catch {
        // Proceed with detaching locally even if remote deletion is already handled
      }
    }
    onChange(null);
  };

  const handleRemoveMultiItem = async (idx) => {
    const list = Array.isArray(value) ? value : [];
    const target = list[idx];
    if (target?.publicId) {
      try {
        await uploadsApi.deleteMedia(target.publicId, target.resourceType || 'image');
      } catch {
        // Proceed locally
      }
    }
    onChange(list.filter((_, i) => i !== idx));
  };

  const accept =
    mode === 'single-video'
      ? 'video/mp4,video/webm,video/quicktime'
      : 'image/jpeg,image/png,image/webp,image/avif';

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-medium uppercase tracking-refined text-dark-brown">
          {label}
        </label>
      )}

      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-sand-beige bg-ivory-white/50 px-4 py-4 text-xs uppercase tracking-refined text-dark-brown transition hover:border-warm-brown">
        {uploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-warm-brown" />
            <span>Uploading {progress > 0 ? `${progress}%` : '...'}</span>
          </>
        ) : (
          <>
            <Upload className="h-4 w-4 text-warm-brown" />
            <span>
              {mode === 'single-video'
                ? 'Upload Video'
                : mode === 'multiple-images'
                ? 'Upload Images'
                : 'Upload Image'}
            </span>
          </>
        )}
        <input
          type="file"
          accept={accept}
          multiple={mode === 'multiple-images'}
          disabled={uploading}
          onChange={handleFileSelect}
          className="sr-only"
        />
      </label>

      {helperText && <p className="text-xs text-charcoal/60">{helperText}</p>}

      {/* Previews */}
      {mode === 'single-image' && value?.url && (
        <div className="relative inline-block border border-sand-beige bg-ivory-white p-1">
          <img
            src={value.url}
            alt="Uploaded preview"
            onError={handleImageFallback(INLINE_SVG_FALLBACK)}
            className="h-28 w-44 object-cover"
          />
          <button
            type="button"
            onClick={handleRemoveSingle}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-sm bg-charcoal/80 p-1 text-ivory-white hover:bg-dark-brown"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {mode === 'single-video' && value?.url && (
        <div className="flex items-center justify-between border border-sand-beige bg-ivory-white px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-2 truncate text-dark-brown">
            <Film className="h-4 w-4 text-warm-brown" />
            {value.publicId || value.url}
          </span>
          <button
            type="button"
            onClick={handleRemoveSingle}
            aria-label="Remove video"
            className="text-dark-brown hover:text-warm-brown"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      {mode === 'multiple-images' && Array.isArray(value) && value.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((item, idx) => (
            <div key={item.publicId || idx} className="relative border border-sand-beige bg-ivory-white p-1">
              <img
                src={item.url}
                alt={`Gallery item ${idx + 1}`}
                onError={handleImageFallback(INLINE_SVG_FALLBACK)}
                className="aspect-square w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemoveMultiItem(idx)}
                aria-label="Remove gallery item"
                className="absolute right-2 top-2 rounded-sm bg-charcoal/80 p-1 text-ivory-white hover:bg-dark-brown"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
