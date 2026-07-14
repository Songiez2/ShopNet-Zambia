import React, { useState, useEffect } from 'react';
import { Users, Search, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { getMyShopFollowers } from '@/lib/api';
import type { Profile } from '@/types/types';

export default function SellerFollowersPage() {
  const [followers, setFollowers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getMyShopFollowers().then(f => { setFollowers(f); setLoading(false); });
  }, []);

  const filtered = followers.filter(f =>
    !search || (f.full_name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Followers</h2>
        <p className="text-sm text-muted-foreground">People who follow your shop and receive your updates</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">Total Followers</p>
            <p className="text-3xl font-bold mt-0.5 text-primary">{followers.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">This Month</p>
            <p className="text-3xl font-bold mt-0.5">
              {followers.filter(f => {
                const created = new Date((f as Profile & { created_at?: string }).created_at ?? '');
                const now = new Date();
                return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
              }).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Followers list */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="w-4 h-4 text-primary" /> Followers List
            </CardTitle>
            <div className="relative w-48">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input className="pl-8 h-8 text-sm" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3"><Skeleton className="w-10 h-10 rounded-full" /><Skeleton className="h-4 w-40" /></div>
            ))}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-sm">{followers.length === 0 ? 'No followers yet. Share your shop to grow your audience!' : 'No results match your search.'}</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map(follower => (
                <div key={follower.id} className="flex items-center gap-3 py-3">
                  <Avatar className="w-10 h-10 shrink-0">
                    <AvatarImage src={follower.avatar_url ?? ''} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                      {follower.full_name?.[0] ?? 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{follower.full_name ?? 'Anonymous'}</p>
                    {(follower.city || follower.country) && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {[follower.city, follower.country].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground shrink-0">
                    {new Date((follower as Profile & { created_at?: string }).created_at ?? '').toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
