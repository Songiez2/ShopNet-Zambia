import React, { useState, useEffect } from 'react';
import { Wrench, AlertTriangle, CheckCircle, Loader2, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getAppSettings, adminUpdateAppSettings } from '@/lib/api';
import { toast } from 'sonner';

export default function AdminMaintenancePage() {
  const [maintenance, setMaintenance] = useState(false);
  const [message, setMessage] = useState("We're performing scheduled maintenance. Back shortly!");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAppSettings().then(settings => {
      const map: Record<string, string> = {};
      settings.forEach(s => { map[s.key] = s.value ?? ''; });
      setMaintenance(map['maintenance_mode'] === 'true');
      if (map['maintenance_message']) setMessage(map['maintenance_message']);
      setLoading(false);
    });
  }, []);

  async function handleSave() {
    setSaving(true);
    await adminUpdateAppSettings([
      { key: 'maintenance_mode', value: maintenance.toString() },
      { key: 'maintenance_message', value: message },
    ]);
    toast.success(maintenance ? 'Maintenance mode ENABLED — users will see the maintenance page' : 'Maintenance mode disabled — platform is live');
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" /> Maintenance Mode
            {maintenance
              ? <Badge className="bg-destructive/10 text-destructive ml-auto">ACTIVE</Badge>
              : <Badge variant="outline" className="ml-auto text-green-600 border-green-300">LIVE</Badge>
            }
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {maintenance && (
            <div className="flex items-start gap-3 bg-destructive/10 rounded-xl p-4">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-sm text-destructive">Maintenance mode is ON</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  All users (except admins) will see the maintenance message below instead of the platform.
                  Save to apply changes.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/40">
            <div>
              <p className="font-medium text-sm">Enable Maintenance Mode</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {maintenance ? 'Platform is currently in maintenance' : 'Platform is currently live and accepting traffic'}
              </p>
            </div>
            <Switch checked={maintenance} onCheckedChange={setMaintenance} />
          </div>

          <div>
            <Label>Maintenance Message <span className="text-muted-foreground text-xs">(shown to all non-admin visitors)</span></Label>
            <Textarea
              className="mt-1"
              rows={4}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Enter the message users will see during maintenance..."
            />
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <Card className="border-dashed">
              <CardContent className="pt-4 pb-3">
                <p className="text-xs font-semibold mb-1">Current Status</p>
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${maintenance ? 'bg-destructive animate-pulse' : 'bg-green-500'}`} />
                  <p className="text-sm">{maintenance ? 'Under Maintenance' : 'All Systems Operational'}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-dashed">
              <CardContent className="pt-4 pb-3">
                <p className="text-xs font-semibold mb-1">Admin Access</p>
                <p className="text-sm text-muted-foreground">Admins always bypass maintenance mode.</p>
              </CardContent>
            </Card>
          </div>

          <Button onClick={handleSave} disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving
              ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
              : <><CheckCircle className="w-4 h-4 mr-2" />Save Maintenance Settings</>
            }
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
