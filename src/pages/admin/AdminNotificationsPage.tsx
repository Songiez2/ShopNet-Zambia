import React, { useState } from 'react';
import { Bell, Send, Users, Globe, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { adminBroadcastNotification } from '@/lib/api';
import { toast } from 'sonner';

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [country, setCountry] = useState('all');
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!title.trim() || !body.trim()) return;
    setSending(true);
    await adminBroadcastNotification({
      title: title.trim(),
      body: body.trim(),
      target_country: country === 'all' ? undefined : country,
    });
    toast.success('Notification broadcast sent to all users');
    setTitle('');
    setBody('');
    setSending(false);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="w-5 h-5 text-primary" />Broadcast Notification</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Notification Title</Label>
              <Input className="mt-1" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Platform Update" />
            </div>
            <div>
              <Label>Target Country</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  <SelectItem value="ZM">Zambia</SelectItem>
                  <SelectItem value="ZW">Zimbabwe</SelectItem>
                  <SelectItem value="ZA">South Africa</SelectItem>
                  <SelectItem value="KE">Kenya</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Message Body</Label>
            <Textarea className="mt-1" rows={4} value={body} onChange={e => setBody(e.target.value)} placeholder="Write the notification message here..." />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <div className="flex-1 bg-muted rounded-xl p-3 text-sm text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4 shrink-0" />
              This will be sent to all registered users {country !== 'all' ? `in ${country}` : 'worldwide'} as an in-app notification.
            </div>
            <Button
              onClick={handleSend}
              disabled={sending || !title.trim() || !body.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Send
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
