import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Trash2, Image, Video, Loader2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getMyShopStories, createStory, deleteStory } from '@/lib/api';
import type { Story } from '@/types/types';
import { toast } from 'sonner';
import { MediaUpload } from '@/components/ui/media-upload';

export default function SellerStoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyShopStories().then(s => { setStories(s); setLoading(false); });
  }, []);

  function isExpired(story: Story) {
    return story.expires_at ? new Date(story.expires_at) < new Date() : false;
  }

  async function handleCreate() {
    if (!mediaUrl.trim()) { toast.error('Upload or paste a media URL'); return; }
    setSaving(true);
    const s = await createStory({ media_url: mediaUrl.trim(), media_type: mediaType, caption: caption.trim() || undefined });
    if (s) {
      setStories(prev => [s, ...prev]);
      toast.success('Story published! It will expire in 24 hours.');
      setOpen(false);
      setMediaUrl(''); setCaption('');
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    await deleteStory(id);
    setStories(prev => prev.filter(s => s.id !== id));
    toast.success('Story deleted');
  }

  const active = stories.filter(s => !isExpired(s));
  const expired = stories.filter(s => isExpired(s));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Stories</h2>
          <p className="text-sm text-muted-foreground">Share 24-hour stories to engage your followers</p>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> New Story
        </Button>
      </div>

      {/* Active stories */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="w-4 h-4 text-primary" /> Active Stories
            <Badge className="bg-primary/10 text-primary ml-1">{active.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="aspect-[9/16] rounded-xl" />)}
            </div>
          ) : active.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No active stories. Post one to engage followers!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {active.map(story => (
                <StoryCard key={story.id} story={story} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expired */}
      {expired.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-muted-foreground">
              <Clock className="w-4 h-4" /> Expired Stories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {expired.map(story => (
                <StoryCard key={story.id} story={story} onDelete={handleDelete} expired />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <DialogHeader><DialogTitle>New Story</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Media Type</Label>
              <div className="flex gap-2 mt-1">
                {(['image', 'video'] as const).map(t => (
                  <Button key={t} size="sm" variant={mediaType === t ? 'default' : 'outline'}
                    onClick={() => setMediaType(t)}
                    className={mediaType === t ? 'bg-primary text-primary-foreground' : ''}>
                    {t === 'image' ? <Image className="w-4 h-4 mr-1.5" /> : <Video className="w-4 h-4 mr-1.5" />}
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label>Media File</Label>
              <div className="mt-1">
                <MediaUpload
                  bucket="story-assets"
                  pathPrefix="stories/"
                  value={mediaUrl}
                  onChange={url => { setMediaUrl(url); if (url.match(/\.(mp4|webm|mov|ogg)$/i)) setMediaType('video'); else setMediaType('image'); }}
                  accept={mediaType === 'video' ? 'image/*,video/*' : 'image/*'}
                  variant="inline"
                  label="Upload Story Media"
                  showUrlInput
                />
              </div>
            </div>
            <div>
              <Label>Caption <span className="text-muted-foreground">(optional)</span></Label>
              <Input className="mt-1" placeholder="Write a caption..." value={caption} onChange={e => setCaption(e.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground bg-muted rounded-lg p-3">
              Stories expire after 24 hours and are visible to all visitors on your shop profile.
            </p>
            <Button onClick={handleCreate} disabled={saving || !mediaUrl.trim()} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-2">
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Publishing...</> : 'Publish Story'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StoryCard({ story, onDelete, expired }: { story: Story; onDelete: (id: string) => void; expired?: boolean }) {
  const expiresAt = story.expires_at ? new Date(story.expires_at) : null;
  const hoursLeft = expiresAt ? Math.max(0, Math.round((expiresAt.getTime() - Date.now()) / 3600000)) : 0;

  return (
    <div className={`relative rounded-xl overflow-hidden aspect-[9/16] bg-muted group ${expired ? 'opacity-50' : ''}`}>
      {story.media_type === 'image' ? (
        <img src={story.media_url} alt={story.caption ?? ''} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-muted">
          <Video className="w-8 h-8 text-muted-foreground" />
        </div>
      )}
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      {story.caption && (
        <p className="absolute bottom-8 left-2 right-2 text-white text-xs font-medium line-clamp-2">{story.caption}</p>
      )}
      {!expired && (
        <Badge className="absolute top-2 left-2 bg-primary/90 text-primary-foreground text-[10px]">
          {hoursLeft}h left
        </Badge>
      )}
      {expired && (
        <Badge className="absolute top-2 left-2 bg-black/60 text-white text-[10px]">Expired</Badge>
      )}
      <button
        onClick={() => onDelete(story.id)}
        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
