import React, { useEffect, useState } from 'react';
import { Package, Search, Trash2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/db/supabase';
import type { Product } from '@/types/types';
import { toast } from 'sonner';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    supabase.from('products')
      .select('*, shop:shops(id,name)')
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data }) => { setProducts(Array.isArray(data) ? data as Product[] : []); setLoading(false); });
  }, []);

  async function handleRemove(id: string) {
    await supabase.from('products').update({ status: 'removed' }).eq('id', id);
    setProducts(prev => prev.filter(p => p.id !== id));
    toast.success('Product removed');
  }

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
        <CardTitle className="flex items-center gap-2"><Package className="w-5 h-5 text-primary" />Products ({products.length})</CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9 w-56" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Product', 'Shop', 'Price', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded overflow-hidden bg-muted shrink-0">
                          {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package className="w-3.5 h-3.5 text-muted-foreground" /></div>}
                        </div>
                        <span className="font-medium truncate max-w-[140px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground text-xs">{(p.shop as { name?: string })?.name ?? '–'}</td>
                    <td className="py-3 pr-4 whitespace-nowrap text-sm">{p.bulk_price ? `K${p.bulk_price.toLocaleString()}` : '–'}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <Badge variant="secondary" className={p.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}>{p.status}</Badge>
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleRemove(p.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-8 text-muted-foreground">No products found</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
