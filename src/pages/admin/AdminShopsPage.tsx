import React, { useState, useEffect } from 'react';
import { Store, Search, CheckCircle, Ban, MoreVertical, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { adminGetAllShops, adminUpdateShopStatus, adminFeatureShop } from '@/lib/api';
import type { Shop } from '@/types/types';
import { toast } from 'sonner';

const TIER_CLASS: Record<string, string> = {
  free: 'bg-muted text-muted-foreground',
  verified: 'verified-badge-green',
  premium: 'verified-badge-blue',
  gold: 'verified-badge-gold',
  platinum: 'verified-badge-platinum',
};

export default function AdminShopsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [confirmAction, setConfirmAction] = useState<{ shop: Shop; action: string } | null>(null);

  useEffect(() => {
    adminGetAllShops().then(s => { setShops(s); setLoading(false); });
  }, []);

  async function handleAction() {
    if (!confirmAction) return;
    const { shop, action } = confirmAction;
    if (action === 'suspend') {
      await adminUpdateShopStatus(shop.id, 'suspended');
      setShops(prev => prev.map(s => s.id === shop.id ? { ...s, status: 'suspended' } : s));
      toast.success('Shop suspended');
    } else if (action === 'activate') {
      await adminUpdateShopStatus(shop.id, 'active');
      setShops(prev => prev.map(s => s.id === shop.id ? { ...s, status: 'active' } : s));
      toast.success('Shop activated');
    } else if (action === 'feature') {
      await adminFeatureShop(shop.id, true);
      toast.success('Shop featured on homepage');
    }
    setConfirmAction(null);
  }

  const filtered = shops.filter(s => {
    const matchesSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.city?.toLowerCase().includes(search.toLowerCase());
    const matchesTier = tierFilter === 'all' || s.tier === tierFilter;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2"><Store className="w-5 h-5 text-primary" />Shops ({shops.length})</CardTitle>
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9 w-48" placeholder="Search shops..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="platinum">Platinum</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Shop', 'Tier', 'Status', 'Rating', 'Products', 'Actions'].map(h => (
                      <th key={h} className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(shop => (
                    <tr key={shop.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg overflow-hidden bg-muted shrink-0">
                            {shop.logo_url ? <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-xs font-bold">{shop.name[0]}</div>}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate max-w-[120px]">{shop.name}</p>
                            <p className="text-xs text-muted-foreground">{shop.city ?? '–'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge className={`capitalize text-xs ${TIER_CLASS[shop.tier ?? 'free']}`}>{shop.tier ?? 'free'}</Badge>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge className={shop.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'} variant="secondary">
                          {shop.status ?? 'active'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-xs flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-accent text-accent" />{shop.rating_avg.toFixed(1)}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground text-xs">{shop.products_count}</td>
                      <td className="py-3 whitespace-nowrap">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setConfirmAction({ shop, action: 'feature' })}>
                              <Star className="w-4 h-4 mr-2 text-accent" />Feature Shop
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {shop.status === 'suspended' ? (
                              <DropdownMenuItem onClick={() => setConfirmAction({ shop, action: 'activate' })}>
                                <CheckCircle className="w-4 h-4 mr-2 text-primary" />Activate
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => setConfirmAction({ shop, action: 'suspend' })} className="text-destructive">
                                <Ban className="w-4 h-4 mr-2" />Suspend
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <div className="text-center py-8 text-muted-foreground">No shops found</div>}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="capitalize">{confirmAction?.action} Shop?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.action === 'suspend' ? `"${confirmAction.shop.name}" will be hidden from public view.` :
               confirmAction?.action === 'activate' ? `"${confirmAction.shop.name}" will be visible to all users.` :
               `"${confirmAction?.shop.name}" will be featured on the homepage.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleAction} className={confirmAction?.action === 'suspend' ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground'}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
