import React, { useEffect, useState } from 'react';
import { ImageIcon, Plus, Trash2, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/db/supabase';
import type { HeroBanner } from '@/types/types';
import { toast } from 'sonner';
import { MediaUpload } from '@/components/ui/media-upload';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: '', image_url: '', link_url: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('hero_banners').select('*').order('sort_order').then(({ data }) => {
      setBanners(Array.isArray(data) ? data as HeroBanner[] : []);
      setLoading(false);
    });
  }, []);

  async function handleCreate() {
    if (!form.image_url) return;
    setSaving(true);
    const { data } = await supabase.from('hero_banners').insert({
      title: form.title || null,
      image_url: form.image_url,
      link_url: form.link_url || null,
      sort_order: banners.length,
      is_active: true,
    }).select().maybeSingle();
    if (data) setBanners(prev => [...prev, data as HeroBanner]);
    setSaving(false);
    setDialogOpen(false);
    setForm({ title: '', image_url: '', link_url: '' });
    toast.success('Banner created');
  }

  async function handleToggle(id: string, current: boolean) {
    await supabase.from('hero_banners').update({ is_active: !current }).eq('id', id);
    setBanners(prev => prev.map(b => b.id === id ? { ...b, is_active: !current } : b));
  }

  async function handleDelete(id: string) {
    await supabase.from('hero_banners').delete().eq('id', id);
    setBanners(prev => prev.filter(b => b.id !== id));
    toast.success('Banner removed');
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2"><ImageIcon className="w-5 h-5 text-primary" />Hero Banners ({banners.length})</CardTitle>
          <Button onClick={() => setDialogOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90"><Plus className="w-4 h-4 mr-2" />Add Banner</Button>
        </CardHeader>
        <CardContent>
          {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div> : (
            <div className="space-y-3">
              {banners.map(b => (
                <div key={b.id} className="flex items-center gap-3 p-3 border border-border rounded-xl">
                  <div className="w-16 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
                    <img src={b.image_url} alt={b.title ?? 'Banner'} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{b.title ?? 'Untitled Banner'}</p>
                    <p className="text-xs text-muted-foreground truncate">{b.link_url ?? 'No link'}</p>
                  </div>
                  <Badge variant="secondary" className={b.is_active ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}>{b.is_active ? 'Active' : 'Hidden'}</Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleToggle(b.id, b.is_active)}>
                    {b.is_active ? <ToggleRight className="w-5 h-5 text-primary" /> : <ToggleLeft className="w-5 h-5 text-muted-foreground" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-destructive" onClick={() => handleDelete(b.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {banners.length === 0 && <div className="text-center py-8 text-muted-foreground">No banners yet</div>}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <DialogHeader><DialogTitle>Add Hero Banner</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title (optional)</Label><Input className="mt-1" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Banner title" /></div>
            <div>
              <Label>Banner Image <span className="text-destructive">*</span></Label>
              <div className="mt-1">
                <MediaUpload
                  bucket="banner-assets"
                  pathPrefix="banners/"
                  value={form.image_url}
                  onChange={url => setForm(f => ({ ...f, image_url: url }))}
                  accept="image/*"
                  variant="inline"
                  label="Upload Banner Image"
                  showUrlInput
                />
              </div>
            </div>
            <div><Label>Link URL (optional)</Label><Input className="mt-1" value={form.link_url} onChange={e => setForm(f => ({ ...f, link_url: e.target.value }))} placeholder="/shops/..." /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={saving || !form.image_url} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
