import React, { useState, useEffect } from 'react';
import { Users, Search, Shield, Ban, CheckCircle, Loader2, MoreVertical } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { adminGetAllUsers, adminUpdateUserStatus } from '@/lib/api';
import type { Profile } from '@/types/types';
import { toast } from 'sonner';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [actionUser, setActionUser] = useState<{ user: Profile; action: 'suspend' | 'activate' } | null>(null);

  useEffect(() => {
    adminGetAllUsers().then(u => { setUsers(u); setLoading(false); });
  }, []);

  async function handleAction() {
    if (!actionUser) return;
    const newStatus = actionUser.action === 'suspend' ? 'suspended' : 'active';
    await adminUpdateUserStatus(actionUser.user.id, newStatus);
    setUsers(prev => prev.map(u => u.id === actionUser.user.id ? { ...u, status: newStatus } : u));
    toast.success(`User ${actionUser.action}ed`);
    setActionUser(null);
  }

  const filtered = users.filter(u => {
    const matchesSearch = !search || u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary" />Users ({users.length})</CardTitle>
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9 w-48" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="user">Users</SelectItem>
                <SelectItem value="moderator">Moderators</SelectItem>
                <SelectItem value="admin">Admins</SelectItem>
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
                    {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(user => (
                    <tr key={user.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-7 h-7">
                            <AvatarImage src={user.avatar_url ?? ''} />
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">{user.full_name?.[0] ?? 'U'}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium truncate max-w-[120px]">{user.full_name ?? 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[120px]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge variant="secondary" className="capitalize text-xs">{user.role}</Badge>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge className={user.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'} variant="secondary">
                          {user.status ?? 'active'}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground text-xs">
                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : '–'}
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {user.status === 'suspended' ? (
                              <DropdownMenuItem onClick={() => setActionUser({ user, action: 'activate' })}>
                                <CheckCircle className="w-4 h-4 mr-2 text-primary" />Activate
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => setActionUser({ user, action: 'suspend' })} className="text-destructive">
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
              {filtered.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">No users found</div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!actionUser} onOpenChange={() => setActionUser(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="capitalize">{actionUser?.action} User?</AlertDialogTitle>
            <AlertDialogDescription>
              {actionUser?.action === 'suspend'
                ? `${actionUser.user.full_name} will not be able to sign in until reactivated.`
                : `${actionUser?.user.full_name} will regain full access to the platform.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleAction} className={actionUser?.action === 'suspend' ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground'}>
              {actionUser?.action === 'suspend' ? 'Suspend' : 'Activate'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
