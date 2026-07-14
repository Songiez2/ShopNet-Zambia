import React, { useRef, useState } from 'react';
import { Upload, X, ImageIcon, Video, Loader2, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';

// ─── Compression helpers ─────────────────────────────────────────────────────

async function compressImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = async () => {
      URL.revokeObjectURL(url);
      const MAX_PX = 1080;
      let { width, height } = img;
      if (width > MAX_PX || height > MAX_PX) {
        if (width > height) { height = Math.round(height * MAX_PX / width); width = MAX_PX; }
        else { width = Math.round(width * MAX_PX / height); height = MAX_PX; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.8;
      let blob: Blob | null = null;
      while (quality >= 0.3) {
        blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/webp', quality));
        if (blob && blob.size <= 1024 * 1024) break;
        quality -= 0.1;
      }
      if (!blob) { reject(new Error('Compression failed')); return; }
      const safeName = file.name.replace(/[^a-zA-Z0-9]/g, '_').replace(/\.[^.]+$/, '') + '.webp';
      const compressed = new File([blob], safeName, { type: 'image/webp' });
      resolve(compressed);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image load failed')); };
    img.src = url;
  });
}

function safeName(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_');
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface MediaUploadProps {
  /** Supabase storage bucket name */
  bucket: string;
  /** Path prefix inside bucket, e.g. "avatars/" */
  pathPrefix?: string;
  /** Current URL value */
  value?: string;
  /** Called with the final public URL after upload, or when URL input changes */
  onChange: (url: string) => void;
  /** File input accept string — default "image/*" */
  accept?: string;
  /** Visual variant */
  variant?: 'avatar' | 'cover' | 'square' | 'inline';
  /** Label shown on empty state */
  label?: string;
  disabled?: boolean;
  /** Show URL text input as alternative */
  showUrlInput?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function MediaUpload({
  bucket,
  pathPrefix = '',
  value,
  onChange,
  accept = 'image/*',
  variant = 'inline',
  label = 'Upload Media',
  disabled = false,
  showUrlInput = false,
}: MediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [urlMode, setUrlMode] = useState(false);

  const isVideo = value?.match(/\.(mp4|webm|mov|ogg)$/i);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.files?.[0];
    if (!raw) return;
    e.target.value = '';

    setUploading(true);
    setProgress(10);

    try {
      let file = raw;
      const isImg = raw.type.startsWith('image/');

      // Compress images that exceed 1 MB
      if (isImg && raw.size > 1024 * 1024) {
        file = await compressImage(raw);
        toast.info(`Image compressed to ${(file.size / 1024).toFixed(0)} KB`);
      }

      setProgress(40);
      const ext = file.name.split('.').pop() ?? 'bin';
      const name = `${pathPrefix}${Date.now()}_${safeName(file.name)}`;

      const { error } = await supabase.storage.from(bucket).upload(name, file, { upsert: true, contentType: file.type });
      if (error) throw error;

      setProgress(90);
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(name);
      onChange(publicUrl);
      toast.success('Media uploaded successfully');
      setProgress(100);
    } catch (err: unknown) {
      toast.error('Upload failed — ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setTimeout(() => { setUploading(false); setProgress(0); }, 600);
    }
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange('');
  }

  // ── Avatar variant ──────────────────────────────────────────────────────────
  if (variant === 'avatar') {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-muted border-2 border-border flex items-center justify-center">
            {value
              ? <img src={value} alt="avatar" className="w-full h-full object-cover" />
              : <ImageIcon className="w-8 h-8 text-muted-foreground" />
            }
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || uploading}
            className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
          </button>
          <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={handleFile} />
        </div>
        {uploading && <Progress value={progress} className="w-20 h-1" />}
      </div>
    );
  }

  // ── Cover variant ───────────────────────────────────────────────────────────
  if (variant === 'cover') {
    return (
      <div className="relative w-full aspect-[3/1] rounded-xl overflow-hidden bg-muted border border-border group">
        {value
          ? isVideo
            ? <video src={value} className="w-full h-full object-cover" muted playsInline />
            : <img src={value} alt="cover" className="w-full h-full object-cover" />
          : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageIcon className="w-8 h-8 opacity-40" />
              <span className="text-xs">{label}</span>
            </div>
          )
        }
        {/* Overlay controls */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Button
            type="button" size="sm" variant="ghost"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || uploading}
            className="border border-white/60 text-white hover:bg-white/10"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Upload className="w-4 h-4 mr-1" />}
            {uploading ? 'Uploading...' : 'Change'}
          </Button>
          {value && (
            <Button type="button" size="sm" variant="ghost" onClick={handleClear}
              className="border border-white/60 text-white hover:bg-white/10">
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={handleFile} />
        {uploading && (
          <div className="absolute bottom-0 left-0 right-0 px-3 pb-2">
            <Progress value={progress} className="h-1.5 bg-white/30" />
          </div>
        )}
      </div>
    );
  }

  // ── Square variant (product images, story thumbnails) ──────────────────────
  if (variant === 'square') {
    return (
      <div
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        className={`relative aspect-square rounded-xl overflow-hidden bg-muted border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/60 transition-colors group ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {value
          ? isVideo
            ? <video src={value} className="w-full h-full object-cover" muted playsInline />
            : <img src={value} alt="" className="w-full h-full object-cover" />
          : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground p-2">
              {accept.includes('video') ? <Video className="w-6 h-6 opacity-50" /> : <ImageIcon className="w-6 h-6 opacity-50" />}
              <span className="text-xs text-center">{uploading ? 'Uploading...' : label}</span>
            </div>
          )
        }
        {value && (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); handleClear(e); }}
            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-3 h-3" />
          </button>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-background/60 flex flex-col items-center justify-center gap-1 px-3">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <Progress value={progress} className="w-full h-1.5" />
          </div>
        )}
        <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={handleFile} />
      </div>
    );
  }

  // ── Inline variant (default — for forms) ───────────────────────────────────
  return (
    <div className="space-y-2">
      {/* Preview */}
      {value && (
        <div className="relative w-full max-h-48 rounded-lg overflow-hidden bg-muted border border-border">
          {isVideo
            ? <video src={value} controls className="w-full max-h-48 object-contain" />
            : <img src={value} alt="preview" className="w-full max-h-48 object-contain" />
          }
          <button
            type="button" onClick={handleClear}
            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-destructive/80 text-white flex items-center justify-center hover:bg-destructive"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Upload button row */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || uploading}
          className="flex-1"
        >
          {uploading
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading...</>
            : <><Upload className="w-4 h-4 mr-2" />{value ? 'Change File' : label}</>
          }
        </Button>
        {showUrlInput && (
          <Button
            type="button" variant="ghost" size="sm"
            onClick={() => setUrlMode(v => !v)}
            className="shrink-0"
            title="Enter URL directly"
          >
            <LinkIcon className="w-4 h-4" />
          </Button>
        )}
        <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={handleFile} />
      </div>

      {/* URL fallback input */}
      {(showUrlInput && urlMode) && (
        <Input
          placeholder="Paste URL directly..."
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          className="text-xs"
        />
      )}

      {/* Progress bar */}
      {uploading && <Progress value={progress} className="h-1.5" />}

      <p className="text-xs text-muted-foreground">
        {accept.includes('video') ? 'Images & videos supported' : 'JPEG, PNG, WEBP, GIF • Auto-compressed if over 1 MB'}
      </p>
    </div>
  );
}
