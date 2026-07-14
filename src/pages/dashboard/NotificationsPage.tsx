import React, { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { getMyNotifications, markNotificationRead, markAllNotificationsRead } from '@/lib/api';
import type { Notification } from '@/types/types';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

// Notification type → icon color
const TYPE_COLORS: Record<string, string> = {
  order: 'bg-blue-500',
  payment: 'bg-green-500',
  verification: 'bg-primary',
  system: 'bg-muted-foreground',
  promotion: 'bg-accent',
  message: 'bg-purple-500',
  alert: 'bg-destructive',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getMyNotifications().then(n => { setNotifications(n); setLoading(false); });
  }, []);

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    toast.success('All notifications marked as read');
  }

  async function handleClick(n: Notification) {
    // Mark as read
    if (!n.is_read) {
      await markNotificationRead(n.id);
      setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, is_read: true } : item));
    }
    // Navigate if notification has a link in data
    const link = n.data?.link as string | undefined;
    if (link) {
      if (link.startsWith('http')) {
        window.open(link, '_blank', 'noopener');
      } else {
        navigate(link);
      }
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Notifications
            {unreadCount > 0 && (
              <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount}</span>
            )}
          </CardTitle>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-primary shrink-0">
              <CheckCheck className="w-4 h-4 mr-1" /> Mark all read
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map(n => {
                const dotColor = TYPE_COLORS[n.type] ?? 'bg-primary';
                const hasLink = !!(n.data?.link as string | undefined);
                return (
                  <div
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`flex items-start gap-3 py-4 -mx-4 px-4 transition-colors ${
                      hasLink ? 'cursor-pointer hover:bg-muted/50' : n.is_read ? '' : 'cursor-pointer hover:bg-muted/50'
                    } ${!n.is_read ? 'bg-primary/5' : ''}`}
                  >
                    {/* Dot indicator */}
                    <div className="mt-1.5 shrink-0">
                      <div className={`w-2.5 h-2.5 rounded-full ${n.is_read ? 'bg-muted' : dotColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2">
                        <p className={`text-sm font-medium flex-1 ${n.is_read ? 'text-muted-foreground' : 'text-foreground'}`}>
                          {n.title}
                        </p>
                        {hasLink && <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />}
                      </div>
                      <p className="text-xs text-muted-foreground text-pretty mt-0.5">{n.body}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
                        <Badge variant="outline" className="text-[10px] h-4 px-1.5 capitalize">{n.type}</Badge>
                      </div>
                    </div>
                    {!n.is_read && (
                      <button
                        onClick={e => { e.stopPropagation(); handleClick(n); }}
                        className="text-muted-foreground hover:text-primary shrink-0 mt-1"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
