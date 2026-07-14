import React, { useEffect, useState } from 'react';
import { Megaphone, CheckCircle, XCircle, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/db/supabase';
import type { Advertisement } from '@/types/types';
import { toast } from 'sonner';

const STATUS_CLASS: Record<string, string> = {
  active: 'bg-primary/10 text-primary',
  pending: 'bg-accent/10 text-accent',
  rejected: 'bg-destructive/10 text-destructive',
  paused: 'bg-muted text-muted-foreground',
  completed: 'bg-muted text-muted-foreground',
};

export default function AdminAdsPage() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('advertisements')
      .select('*, shop:shops(id,name)')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => { setAds(Array.isArray(data) ? data as Advertisement[] : []); setLoading(false); });
  }, []);

  async function handleStatus(id: string, status: 'active' | 'rejected') {
    await supabase.from('advertisements').update({ status }).eq('id', id);
    setAds(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    toast.success(`Ad ${status}`);
  }

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-primary" />Advertisements ({ads.length})</CardTitle></CardHeader>
      <CardContent>
        {loading ? <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Title', 'Shop', 'Placement', 'Budget', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ads.map(ad => (
                  <tr key={ad.id} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4 whitespace-nowrap font-medium max-w-[140px] truncate">{ad.title}</td>
                    <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground">{(ad.shop as { name?: string })?.name ?? '–'}</td>
                    <td className="py-3 pr-4 whitespace-nowrap"><Badge variant="secondary" className="text-xs capitalize">{ad.placement.replace(/_/g, ' ')}</Badge></td>
                    <td className="py-3 pr-4 whitespace-nowrap text-sm">{ad.budget ? `K${ad.budget.toLocaleString()}` : '–'}</td>
                    <td className="py-3 pr-4 whitespace-nowrap"><Badge variant="secondary" className={STATUS_CLASS[ad.status]}>{ad.status}</Badge></td>
                    <td className="py-3 whitespace-nowrap flex items-center gap-1">
                      {ad.status === 'pending' && (
                        <>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => handleStatus(ad.id, 'active')}><CheckCircle className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleStatus(ad.id, 'rejected')}><XCircle className="w-4 h-4" /></Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {ads.length === 0 && <div className="text-center py-8 text-muted-foreground">No advertisements found</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
