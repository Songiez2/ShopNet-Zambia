import React, { useEffect, useState } from 'react';
import { BookOpen, Trash2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/db/supabase';
import type { Story } from '@/types/types';
import { toast } from 'sonner';

export default function AdminStoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('stories')
      .select('*, shop:shops(id,name,logo_url)')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => { setStories(Array.isArray(data) ? data as Story[] : []); setLoading(false); });
  }, []);

  async function handleDelete(id: string) {
    await supabase.from('stories').delete().eq('id', id);
    setStories(prev => prev.filter(s => s.id !== id));
    toast.success('Story removed');
  }

  const isExpired = (s: Story) => new Date(s.expires_at) < new Date();

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" />Stories ({stories.length})</CardTitle></CardHeader>
      <CardContent>
        {loading ? <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div> : (
          <div className="space-y-2">
            {stories.map(s => (
              <div key={s.id} className="flex items-center gap-3 p-3 border border-border rounded-xl">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
                  {s.media_type === 'image' ? (
                    <img src={s.media_url} alt="Story" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted"><Eye className="w-4 h-4 text-muted-foreground" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{(s.shop as { name?: string })?.name ?? 'Unknown Shop'}</p>
                  <p className="text-xs text-muted-foreground">{s.media_type} · {s.views_count} views</p>
                </div>
                <Badge variant="secondary" className={isExpired(s) ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}>
                  {isExpired(s) ? 'Expired' : 'Active'}
                </Badge>
                {s.is_ad && <Badge variant="secondary" className="bg-accent/10 text-accent">Ad</Badge>}
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive shrink-0" onClick={() => handleDelete(s.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
            {stories.length === 0 && <div className="text-center py-8 text-muted-foreground">No stories yet</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
