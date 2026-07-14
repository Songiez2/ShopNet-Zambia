import React, { useState, useEffect } from 'react';
import { Settings, DollarSign, Bell, Shield, Globe, Wrench, Loader2, Save, KeyRound, CreditCard, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { getAppSettings, adminUpdateAppSettings } from '@/lib/api';

// Keys must match exactly what's stored in DB app_settings table
const SETTINGS_SCHEMA = [
  {
    tab: 'general', label: 'General', icon: Globe,
    settings: [
      { key: 'app_name', label: 'Platform Name', type: 'text', defaultValue: 'ShopNet Zambia', hint: 'Displayed in the browser title and emails' },
      { key: 'app_tagline', label: 'Tagline', type: 'text', defaultValue: "Zambia's Trusted Business Discovery Platform", hint: '' },
      { key: 'support_email', label: 'Support Email', type: 'text', defaultValue: 'support@shopnetzambia.com', hint: 'Users see this for help requests' },
      { key: 'support_phone', label: 'Support Phone', type: 'text', defaultValue: '+260977000000', hint: 'Displayed on contact pages' },
      { key: 'default_country', label: 'Default Country', type: 'text', defaultValue: 'Zambia', hint: '' },
      { key: 'default_currency', label: 'Default Currency', type: 'text', defaultValue: 'ZMW', hint: 'e.g. ZMW, USD, ZAR' },
    ],
  },
  {
    tab: 'business', label: 'Business Rules', icon: DollarSign,
    settings: [
      { key: 'verification_fee', label: 'Verification Fee (K)', type: 'number', defaultValue: '500', hint: 'One-time fee for shop verification' },
      { key: 'free_shop_product_limit', label: 'Free Plan Product Limit', type: 'number', defaultValue: '3', hint: 'Max products a free shop can list' },
      { key: 'bus_commission_percent', label: 'Bus Ticket Commission (%)', type: 'number', defaultValue: '5', hint: 'Platform cut on each bus ticket sale' },
      { key: 'event_commission_percent', label: 'Event Ticket Commission (%)', type: 'number', defaultValue: '8', hint: 'Platform cut on each event ticket sale' },
    ],
  },
  {
    tab: 'ads', label: 'Ad Pricing', icon: Building2,
    settings: [
      { key: 'ad_homepage_banner_price', label: 'Homepage Banner (K/week)', type: 'number', defaultValue: '500', hint: 'Price for homepage banner placement per week' },
      { key: 'ad_sponsored_product_price', label: 'Sponsored Product (K/week)', type: 'number', defaultValue: '200', hint: 'Price for sponsored product listing per week' },
      { key: 'ad_story_price', label: 'Story Ad (K/24h)', type: 'number', defaultValue: '150', hint: 'Price for story ad per 24 hours' },
      { key: 'ad_popup_price', label: 'Popup Ad (K/week)', type: 'number', defaultValue: '300', hint: 'Price for popup ad per week' },
    ],
  },
  {
    tab: 'payments', label: 'Payments', icon: CreditCard,
    settings: [
      { key: 'mtn_money_number', label: 'MTN Mobile Money Number', type: 'text', defaultValue: '', hint: 'Users send payments to this number' },
      { key: 'airtel_money_number', label: 'Airtel Money Number', type: 'text', defaultValue: '', hint: 'Users send payments to this number' },
      { key: 'bank_name', label: 'Bank Name', type: 'text', defaultValue: '', hint: '' },
      { key: 'bank_account', label: 'Bank Account Number', type: 'text', defaultValue: '', hint: '' },
      { key: 'payment_instructions', label: 'Payment Instructions', type: 'textarea', defaultValue: 'Send payment to MTN/Airtel Money number above. Reference your shop name.', hint: 'Shown to users when making payments' },
    ],
  },
  {
    tab: 'notifications', label: 'Notifications', icon: Bell,
    settings: [
      { key: 'smtp_host', label: 'SMTP Host', type: 'text', defaultValue: '', hint: 'e.g. smtp.gmail.com' },
      { key: 'smtp_port', label: 'SMTP Port', type: 'number', defaultValue: '587', hint: '' },
      { key: 'smtp_user', label: 'SMTP Username', type: 'text', defaultValue: '', hint: 'Email address used to send' },
      { key: 'smtp_password', label: 'SMTP Password', type: 'password', defaultValue: '', hint: 'App password or SMTP credential' },
      { key: 'firebase_server_key', label: 'Firebase Server Key', type: 'password', defaultValue: '', hint: 'For push notifications via Firebase Cloud Messaging' },
    ],
  },
  {
    tab: 'integrations', label: 'Integrations', icon: KeyRound,
    settings: [
      { key: 'google_maps_api_key', label: 'Google Maps API Key', type: 'password', defaultValue: '', hint: 'Used for shop location maps' },
      { key: 'cloudinary_cloud_name', label: 'Cloudinary Cloud Name', type: 'text', defaultValue: '', hint: '' },
      { key: 'cloudinary_api_key', label: 'Cloudinary API Key', type: 'password', defaultValue: '', hint: 'For media upload via Cloudinary' },
    ],
  },
  {
    tab: 'maintenance', label: 'Maintenance', icon: Wrench,
    settings: [
      { key: 'maintenance_mode', label: 'Maintenance Mode', type: 'boolean', defaultValue: 'false', hint: 'Hides the platform from non-admin users' },
      { key: 'maintenance_message', label: 'Maintenance Message', type: 'textarea', defaultValue: "We're performing scheduled maintenance. Back soon!", hint: 'Shown to users during maintenance' },
    ],
  },
];

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getAppSettings().then(settings => {
      const map: Record<string, string> = {};
      settings.forEach(s => { map[s.key] = s.value ?? ''; });
      setValues(map);
      setLoading(false);
    });
  }, []);

  function getVal(key: string, defaultVal: string) {
    return key in values ? values[key] : defaultVal;
  }

  function setVal(key: string, value: string) {
    setValues(prev => ({ ...prev, [key]: value }));
  }

  async function handleSaveTab(tab: string) {
    const group = SETTINGS_SCHEMA.find(g => g.tab === tab);
    if (!group) return;
    setSaving(tab);
    const updates = group.settings.map(s => ({ key: s.key, value: getVal(s.key, s.defaultValue) }));
    await adminUpdateAppSettings(updates);
    toast.success(`${group.label} settings saved successfully`);
    setSaving(null);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" /> App Settings
          <Badge className="bg-primary/10 text-primary text-xs">⭐ Super Admin</Badge>
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Configure all platform settings. Changes take effect immediately after saving.</p>
      </div>

      <Card>
        <CardContent className="pt-4">
          <Tabs defaultValue="general">
            <TabsList className="flex-wrap h-auto gap-1 mb-6 bg-muted p-1 rounded-xl">
              {SETTINGS_SCHEMA.map(g => {
                const Icon = g.icon;
                return (
                  <TabsTrigger key={g.tab} value={g.tab} className="text-xs flex items-center gap-1.5 data-[state=active]:bg-card">
                    <Icon className="w-3.5 h-3.5" />{g.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {SETTINGS_SCHEMA.map(group => (
              <TabsContent key={group.tab} value={group.tab}>
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    {group.settings.map(setting => (
                      <div key={setting.key} className={setting.type === 'textarea' ? 'md:col-span-2' : ''}>
                        <Label htmlFor={setting.key} className="text-sm font-medium">{setting.label}</Label>
                        {setting.hint && <p className="text-xs text-muted-foreground mt-0.5 mb-1">{setting.hint}</p>}

                        {setting.type === 'boolean' ? (
                          <div className="flex items-center gap-3 mt-1">
                            <Switch
                              id={setting.key}
                              checked={getVal(setting.key, setting.defaultValue) === 'true'}
                              onCheckedChange={v => setVal(setting.key, v.toString())}
                            />
                            <span className="text-sm text-muted-foreground">
                              {getVal(setting.key, setting.defaultValue) === 'true' ? 'Enabled' : 'Disabled'}
                            </span>
                            {getVal(setting.key, setting.defaultValue) === 'true' && (
                              <Badge className="bg-destructive/10 text-destructive">Active</Badge>
                            )}
                          </div>
                        ) : setting.type === 'textarea' ? (
                          <Textarea
                            id={setting.key}
                            value={getVal(setting.key, setting.defaultValue)}
                            onChange={e => setVal(setting.key, e.target.value)}
                            rows={3}
                            className="mt-1"
                          />
                        ) : setting.type === 'password' ? (
                          <div className="flex gap-2 mt-1">
                            <Input
                              id={setting.key}
                              type={showPasswords[setting.key] ? 'text' : 'password'}
                              value={getVal(setting.key, setting.defaultValue)}
                              onChange={e => setVal(setting.key, e.target.value)}
                              className="flex-1 font-mono text-sm"
                              placeholder="Enter value..."
                            />
                            <Button
                              type="button" variant="outline" size="sm"
                              onClick={() => setShowPasswords(p => ({ ...p, [setting.key]: !p[setting.key] }))}
                              className="shrink-0"
                            >
                              {showPasswords[setting.key] ? 'Hide' : 'Show'}
                            </Button>
                          </div>
                        ) : (
                          <Input
                            id={setting.key}
                            type={setting.type}
                            value={getVal(setting.key, setting.defaultValue)}
                            onChange={e => setVal(setting.key, e.target.value)}
                            className="mt-1"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  <Separator />
                  <Button
                    onClick={() => handleSaveTab(group.tab)}
                    disabled={saving === group.tab}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {saving === group.tab
                      ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                      : <><Save className="w-4 h-4 mr-2" />Save {group.label} Settings</>
                    }
                  </Button>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
