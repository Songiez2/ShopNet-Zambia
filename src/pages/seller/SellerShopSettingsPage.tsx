import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Settings, Loader2, MapPin, Clock, BadgeCheck, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { getMyShop, updateShop, createShopApplication, getCategories } from '@/lib/api';
import type { Shop, Category, BusinessHours } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { MediaUpload } from '@/components/ui/media-upload';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const DAY_LABELS: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

const schema = z.object({
  name: z.string().min(2, 'Shop name required'),
  description: z.string().optional(),
  category_id: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  whatsapp: z.string().optional(),
  website: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function SellerShopSettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [shop, setShop] = useState<Shop | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessHours, setBusinessHours] = useState<BusinessHours>({});
  const [justCreated, setJustCreated] = useState(false);

  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', country: 'Zambia' } });

  useEffect(() => {
    Promise.all([getMyShop(), getCategories()]).then(([s, cats]) => {
      setShop(s);
      setCategories(cats);
      if (s) {
        form.reset({
          name: s.name,
          description: s.description ?? '',
          category_id: s.category_id ?? '',
          phone: s.phone ?? '',
          email: s.email ?? '',
          whatsapp: s.whatsapp ?? '',
          website: s.website ?? '',
          address: s.address ?? '',
          city: s.city ?? '',
          country: s.country ?? 'Zambia',
        });
        setBusinessHours(s.business_hours ?? {});
      }
      setLoading(false);
    });
  }, []);

  async function handleLogoChange(url: string) {
    if (shop) { await updateShop(shop.id, { logo_url: url }); setShop(s => s ? { ...s, logo_url: url } : s); }
  }

  async function handleCoverChange(url: string) {
    if (shop) { await updateShop(shop.id, { cover_url: url }); setShop(s => s ? { ...s, cover_url: url } : s); }
  }

  function setDayHours(day: string, field: 'open' | 'close' | 'closed', value: string | boolean) {
    setBusinessHours(prev => ({
      ...prev,
      [day]: { ...(prev[day as keyof BusinessHours] ?? { open: '08:00', close: '17:00', closed: false }), [field]: value },
    }));
  }

  async function onSubmit(values: FormValues) {
    if (!user) return;
    const payload = { ...values, business_hours: businessHours };
    if (shop) {
      await updateShop(shop.id, payload);
      toast.success('Shop settings saved');
    } else {
      await createShopApplication({ ...payload, owner_id: user.id, status: 'active' as const, tier: 'free' as const });
      // Reload fresh shop data so form reflects the saved state
      const s = await getMyShop();
      setShop(s);
      if (s) {
        form.reset({
          name: s.name,
          description: s.description ?? '',
          category_id: s.category_id ?? '',
          phone: s.phone ?? '',
          email: s.email ?? '',
          whatsapp: s.whatsapp ?? '',
          website: s.website ?? '',
          address: s.address ?? '',
          city: s.city ?? '',
          country: s.country ?? 'Zambia',
        });
        setBusinessHours(s.business_hours ?? {});
      }
      setJustCreated(true);
      toast.success('Shop created! Verify your business to unlock more features.');
    }
  }

  return (
    <div className="space-y-6">
      {/* ── Verify-to-unlock banner (shown right after first creation) ── */}
      {justCreated && (
        <div className="rounded-xl border-2 border-primary/40 bg-primary/5 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <BadgeCheck className="w-10 h-10 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-base">🎉 Your shop is live!</p>
            <p className="text-sm text-muted-foreground mt-0.5">
              Verify your business to unlock unlimited products, a verified badge, featured search placement, and ads.
            </p>
          </div>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
            onClick={() => navigate('/dashboard/shop/verification')}
          >
            Verify Now <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5 text-primary" />{shop ? 'Shop Settings' : 'Create Your Shop'}</CardTitle></CardHeader>
        <CardContent>
          {/* Images */}
          <div className="mb-6 space-y-3">
            <div>
              <Label className="text-sm font-medium">Cover Photo</Label>
              <div className="mt-1">
                <MediaUpload
                  bucket="shop-assets"
                  pathPrefix={`covers/${user?.id ?? 'shop'}_`}
                  value={shop?.cover_url ?? ''}
                  onChange={handleCoverChange}
                  variant="cover"
                  accept="image/*"
                  label="Upload Cover Photo"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Shop Logo</Label>
              <div className="mt-1 flex items-center gap-4">
                <MediaUpload
                  bucket="shop-assets"
                  pathPrefix={`logos/${user?.id ?? 'shop'}_`}
                  value={shop?.logo_url ?? ''}
                  onChange={handleLogoChange}
                  variant="avatar"
                  accept="image/*"
                  label="Upload Logo"
                />
                <p className="text-xs text-muted-foreground">Square logo recommended.<br />Will appear on your shop profile.</p>
              </div>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Shop Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={3} placeholder="Describe your business..." /></FormControl><FormMessage /></FormItem>
              )} />

              <FormField control={form.control} name="category_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Category</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <Separator />
              <p className="font-semibold text-sm">Contact Details</p>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} type="tel" placeholder="+260..." /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="whatsapp" render={({ field }) => (
                  <FormItem><FormLabel>WhatsApp</FormLabel><FormControl><Input {...field} type="tel" placeholder="+260..." /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} type="email" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="website" render={({ field }) => (
                  <FormItem><FormLabel>Website</FormLabel><FormControl><Input {...field} placeholder="https://..." /></FormControl><FormMessage /></FormItem>
                )} />
              </div>

              <Separator />
              <p className="font-semibold text-sm flex items-center gap-2"><MapPin className="w-4 h-4" />Location</p>
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="city" render={({ field }) => (
                  <FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} placeholder="Lusaka" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="country" render={({ field }) => (
                  <FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>

              {/* Business Hours */}
              <Separator />
              <p className="font-semibold text-sm flex items-center gap-2"><Clock className="w-4 h-4" />Business Hours</p>
              <div className="space-y-2">
                {DAYS.map(day => {
                  const hours = businessHours[day] ?? { open: '08:00', close: '17:00', closed: false };
                  return (
                    <div key={day} className="flex items-center gap-3">
                      <span className="text-sm w-24 shrink-0">{DAY_LABELS[day]}</span>
                      <Switch checked={!hours.closed} onCheckedChange={v => setDayHours(day, 'closed', !v)} />
                      {!hours.closed && (
                        <>
                          <Input type="time" value={hours.open} onChange={e => setDayHours(day, 'open', e.target.value)} className="h-8 w-28 text-xs" />
                          <span className="text-muted-foreground text-xs">to</span>
                          <Input type="time" value={hours.close} onChange={e => setDayHours(day, 'close', e.target.value)} className="h-8 w-28 text-xs" />
                        </>
                      )}
                      {hours.closed && <span className="text-xs text-muted-foreground">Closed</span>}
                    </div>
                  );
                })}
              </div>

              <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-4" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : shop ? 'Save Settings' : 'Create Shop'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
