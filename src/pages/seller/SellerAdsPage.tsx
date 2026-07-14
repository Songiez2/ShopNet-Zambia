import React, { useState, useEffect } from 'react';
import { Megaphone, Plus, Trash2, Loader2, Eye, Clock, CheckCircle, XCircle, PauseCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { getMyShopAds, createAd, deleteAd } from '@/lib/api';
import type { Advertisement } from '@/types/types';
import { toast } from 'sonner';
import { MediaUpload } from '@/components/ui/media-upload';

const PLACEMENTS = [
  { value: 'homepage_banner', label: 'Homepage Banner' },
  { value: 'sponsored_product', label: 'Sponsored Product' },
  { value: 'sponsored_shop', label: 'Sponsored Shop' },
  { value: 'search_ad', label: 'Search Results' },
  { value: 'category_ad', label: 'Category Page' },
  { value: 'story_ad', label: 'Story Ad' },
  { value: 'popup', label: 'Popup Ad' },
  { value: 'footer_ad', label: 'Footer Banner' },
];

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: 'Pending Review', icon: Clock, className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  active: { label: 'Active', icon: CheckCircle, className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  paused: { label: 'Paused', icon: PauseCircle, className: 'bg-muted text-muted-foreground' },
  completed: { label: 'Completed', icon: CheckCircle, className: 'bg-muted text-muted-foreground' },
  rejected: { label: 'Rejected', icon: XCircle, className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

export default function SellerAdsPage() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', image_url: '', link_url: '', placement: 'homepage_banner', budget: '' });

  useEffect(() => {
    getMyShopAds().then(a => { setAds(a); setLoading(false); });
  }, []);

  function setField(k: keyof typeof form, v: string) {
    setForm(prev => ({ ...prev, [k]: v }));
  }

  async function handleCreate() {
    if (!form.title.trim()) { toast.error('Ad title is required'); return; }
    setSaving(true);
    const ad = await createAd({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      image_url: form.image_url.trim() || undefined,
      link_url: form.link_url.trim() || undefined,
      placement: form.placement,
      budget: form.budget ? parseFloat(form.budget) : undefined,
    });
    if (ad) {
      setAds(prev => [ad, ...prev]);
      toast.success('Ad submitted for review. It will go live once approved.');
      setOpen(false);
      setForm({ title: '', description: '', image_url: '', link_url: '', placement: 'homepage_banner', budget: '' });
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    await deleteAd(id);
    setAds(prev => prev.filter(a => a.id !== id));
    toast.success('Ad removed');
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Advertisements</h2>
          <p className="text-sm text-muted-foreground">Promote your shop and products across the platform</p>
        </div>
        <Button onClick={() => setOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> New Ad
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Ads', value: ads.length },
          { label: 'Active', value: ads.filter(a => a.status === 'active').length },
          { label: 'Pending', value: ads.filter(a => a.status === 'pending').length },
          { label: 'Total Budget', value: `K${ads.reduce((s, a) => s + (a.budget ?? 0), 0).toLocaleString()}` },
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="pt-4 pb-3">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-xl font-bold mt-0.5">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ads list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Megaphone className="w-4 h-4 text-primary" /> Your Campaigns
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
          ) : ads.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No ads yet. Create your first campaign to reach more customers!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {ads.map(ad => {
                const sc = STATUS_CONFIG[ad.status] ?? STATUS_CONFIG.pending;
                const Icon = sc.icon;
                const placement = PLACEMENTS.find(p => p.value === ad.placement)?.label ?? ad.placement;
                return (
                  <div key={ad.id} className="flex items-start gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted/40 transition-colors">
                    {ad.image_url ? (
                      <img src={ad.image_url} alt={ad.title} className="w-16 h-14 rounded-lg object-cover shrink-0 bg-muted" />
                    ) : (
                      <div className="w-16 h-14 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Megaphone className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm truncate">{ad.title}</p>
                        <Badge className={`text-[10px] shrink-0 ${sc.className}`}>
                          <Icon className="w-3 h-3 mr-1" />{sc.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{ad.description}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{placement}</span>
                        {ad.budget && <span>Budget: K{ad.budget.toLocaleString()}</span>}
                        <span>{new Date(ad.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(ad.id)} className="shrink-0 text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>New Advertisement</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Ad Title <span className="text-destructive">*</span></Label>
              <Input className="mt-1" placeholder="e.g. Summer Sale – 30% Off All Items" value={form.title} onChange={e => setField('title', e.target.value)} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea className="mt-1" rows={2} placeholder="Brief description of your promotion..." value={form.description} onChange={e => setField('description', e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Placement</Label>
                <Select value={form.placement} onValueChange={v => setField('placement', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PLACEMENTS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Budget (ZMW)</Label>
                <Input className="mt-1" type="number" placeholder="e.g. 500" value={form.budget} onChange={e => setField('budget', e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Ad Image</Label>
              <div className="mt-1">
                <MediaUpload
                  bucket="ad-assets"
                  pathPrefix="ads/"
                  value={form.image_url}
                  onChange={url => setField('image_url', url)}
                  accept="image/*"
                  variant="inline"
                  label="Upload Ad Image"
                  showUrlInput
                />
              </div>
            </div>
            <div>
              <Label>Destination URL</Label>
              <Input className="mt-1" placeholder="https://shopnet.zm/shops/..." value={form.link_url} onChange={e => setField('link_url', e.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground bg-muted rounded-lg p-3">
              Ads are reviewed within 24 hours. Once approved, they run until the budget is spent or the campaign ends.
            </p>
            <Button onClick={handleCreate} disabled={saving || !form.title.trim()} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Submitting...</> : 'Submit for Review'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
