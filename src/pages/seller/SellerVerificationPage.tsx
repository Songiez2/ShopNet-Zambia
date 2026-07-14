import React, { useState, useEffect } from 'react';
import { BadgeCheck, Upload, CheckCircle, Clock, XCircle, Loader2, CreditCard, FileText, PartyPopper } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import { getMyShop, createPayment, createVerificationRequest } from '@/lib/api';
import type { Shop, SubscriptionDuration } from '@/types/types';

const TIERS = [
  { id: 'verified', label: 'Verified Business', description: 'Verified badge, unlimited products & stories, featured in search, ads', fee: 500, className: 'verified-badge-green', popular: true },
  { id: 'premium', label: 'Premium Business', description: 'All Verified + homepage priority, premium badge, AI insights', fee: 800, className: 'verified-badge-blue', popular: false },
  { id: 'gold', label: 'Gold Business', description: 'All Premium + enhanced analytics, gold badge', fee: 1200, className: 'verified-badge-gold', popular: false },
  { id: 'platinum', label: 'Platinum Business', description: 'All Gold + unlimited ads, top search placement', fee: 2000, className: 'verified-badge-platinum', popular: false },
];

const DURATIONS: { id: SubscriptionDuration; label: string; multiplier: number }[] = [
  { id: '3_months', label: '3 Months', multiplier: 1 },
  { id: '6_months', label: '6 Months', multiplier: 1.8 },
  { id: '12_months', label: '12 Months', multiplier: 3.2 },
  { id: 'lifetime', label: 'Lifetime', multiplier: 8 },
];

const DOCS = [
  { id: 'business_certificate', label: 'Business Certificate' },
  { id: 'tpin', label: 'TPIN Certificate' },
  { id: 'nrc', label: 'NRC / Passport' },
  { id: 'trading_license', label: 'Trading License' },
];

export default function SellerVerificationPage() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [selectedTier, setSelectedTier] = useState('verified');
  const [selectedDuration, setSelectedDuration] = useState<SubscriptionDuration>('3_months');
  const [docs, setDocs] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { getMyShop().then(setShop); }, []);

  async function handleDocUpload(docType: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !shop) { toast.error('Shop not found — save shop settings first'); return; }
    e.target.value = '';
    setUploading(docType);

    const ext = file.name.split('.').pop() ?? 'bin';
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `verification/${shop.id}/${docType}_${Date.now()}_${safeName}`;

    // Use the correct bucket: verification-docs
    const { error } = await supabase.storage.from('verification-docs').upload(path, file, { upsert: true });
    if (error) {
      toast.error(`Upload failed: ${error.message}`);
      setUploading(null);
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from('verification-docs').getPublicUrl(path);
    setDocs(prev => ({ ...prev, [docType]: publicUrl }));
    setUploading(null);
    toast.success(`${DOCS.find(d => d.id === docType)?.label ?? docType} uploaded`);
  }

  const tier = TIERS.find(t => t.id === selectedTier)!;
  const duration = DURATIONS.find(d => d.id === selectedDuration)!;
  const total = Math.round(tier.fee * duration.multiplier);

  async function handleSubmit() {
    if (!shop) { toast.error('No shop found — please create your shop first'); return; }
    if (Object.keys(docs).length === 0) { toast.error('Upload at least one verification document'); return; }
    setSubmitting(true);
    try {
      // 1. Create payment record
      await createPayment({
        type: 'verification',
        amount: total,
        currency: 'ZMW',
        description: `${tier.label} - ${duration.label}`,
        metadata: { tier: selectedTier, duration: selectedDuration, docs },
      });
      // 2. Create verification request so admin can review it
      await createVerificationRequest({
        shop_id: shop.id,
        requested_tier: selectedTier,
        duration: selectedDuration,
        amount_paid: total,
        documents: docs,
      });
      setSubmitted(true);
      toast.success('Application submitted! Admin will review within 24 hours.');
    } catch {
      toast.error('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const isVerified = shop && shop.tier !== 'free';

  // ── Success state ─────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <PartyPopper className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-bold">Application Submitted!</h2>
        <p className="text-muted-foreground max-w-sm">
          Your verification documents and payment details have been sent to our admin team.
          You'll be notified once reviewed — usually within 24 hours.
        </p>
        <div className="flex items-center gap-2 text-sm text-primary font-medium mt-2">
          <Clock className="w-4 h-4" /> Review in progress — check Notifications for updates
        </div>
        <Button variant="outline" onClick={() => setSubmitted(false)} className="mt-4">
          View Application
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Already verified banner */}
      {isVerified && shop && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-primary" />
              <div>
                <p className="font-semibold">Your shop is verified!</p>
                <p className="text-sm text-muted-foreground">
                  {shop.subscription_expires_at
                    ? `Valid until ${new Date(shop.subscription_expires_at).toLocaleDateString()}`
                    : 'Lifetime subscription active'}
                </p>
              </div>
              <Badge className="verified-badge-green ml-auto capitalize">{shop.tier}</Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No shop warning */}
      {!shop && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive font-medium flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0" />
          You need to create your shop first before applying for verification.
        </div>
      )}

      {/* Select tier */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><BadgeCheck className="w-5 h-5 text-primary" />Choose Verification Tier</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TIERS.map(t => (
              <div
                key={t.id}
                onClick={() => setSelectedTier(t.id)}
                className={`relative rounded-xl border-2 p-4 cursor-pointer transition-all ${selectedTier === t.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
              >
                {t.popular && <Badge className="absolute top-2 right-2 bg-accent text-accent-foreground text-xs">Popular</Badge>}
                <div className={`inline-flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-full mb-2 ${t.className}`}>
                  <CheckCircle className="w-3 h-3" /> {t.label}
                </div>
                <p className="text-xs text-muted-foreground mb-2">{t.description}</p>
                <p className="font-bold text-lg">K{t.fee}<span className="text-sm font-normal text-muted-foreground">/3mo</span></p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Duration */}
      <Card>
        <CardHeader><CardTitle className="text-base">Subscription Duration</CardTitle></CardHeader>
        <CardContent>
          <RadioGroup value={selectedDuration} onValueChange={v => setSelectedDuration(v as SubscriptionDuration)}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {DURATIONS.map(d => {
                const price = Math.round(tier.fee * d.multiplier);
                return (
                  <Label key={d.id} htmlFor={d.id} className={`flex flex-col items-center p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedDuration === d.id ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <RadioGroupItem value={d.id} id={d.id} className="sr-only" />
                    <span className="font-semibold text-sm">{d.label}</span>
                    <span className="text-xs text-primary font-bold">K{price}</span>
                    {d.id === '12_months' && <Badge className="mt-1 text-[10px] bg-accent text-accent-foreground">Best Value</Badge>}
                  </Label>
                );
              })}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Upload className="w-4 h-4" />Upload Documents
          </CardTitle>
          <p className="text-xs text-muted-foreground">Upload at least one document. Supported: images (JPG, PNG) and PDF files.</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DOCS.map(doc => (
              <div key={doc.id} className={`rounded-xl border-2 p-3 ${docs[doc.id] ? 'border-primary bg-primary/5' : 'border-dashed border-border'}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {docs[doc.id]
                      ? <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                      : <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                    }
                    <span className="text-sm font-medium truncate">{doc.label}</span>
                  </div>
                  <label className="cursor-pointer shrink-0">
                    <Button
                      variant={docs[doc.id] ? 'secondary' : 'outline'}
                      size="sm"
                      className="pointer-events-none h-7 text-xs"
                      asChild
                    >
                      <span>
                        {uploading === doc.id
                          ? <Loader2 className="w-3 h-3 animate-spin" />
                          : docs[doc.id] ? 'Replace' : 'Upload'
                        }
                      </span>
                    </Button>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="sr-only"
                      disabled={!shop || uploading !== null}
                      onChange={e => handleDocUpload(doc.id, e)}
                    />
                  </label>
                </div>
                {docs[doc.id] && (
                  <a
                    href={docs[doc.id]}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-primary hover:underline mt-1.5 flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3" /> View uploaded file
                  </a>
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            {Object.keys(docs).length} of {DOCS.length} documents uploaded
            {Object.keys(docs).length === 0 && <span className="text-destructive ml-1">— at least 1 required</span>}
          </p>
        </CardContent>
      </Card>

      {/* Summary & Submit */}
      <Card className="border-primary/30">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold">{tier.label} — {duration.label}</p>
              <p className="text-sm text-muted-foreground">Total payment: <strong className="text-primary">K{total}</strong></p>
            </div>
            <CreditCard className="w-6 h-6 text-primary" />
          </div>
          <div className="bg-muted rounded-lg p-3 mb-4 text-xs text-muted-foreground">
            <strong>Payment Instructions:</strong> Send K{total} to ShopNet Zambia via MTN Mobile Money / Airtel Money / Bank Transfer.
            Reference your shop name. Once you submit this form, our team will verify your documents within 24 hours.
          </div>
          <Button
            onClick={handleSubmit}
            disabled={submitting || !shop || Object.keys(docs).length === 0}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting
              ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Submitting...</>
              : 'Submit Verification Application'
            }
          </Button>
          {Object.keys(docs).length === 0 && (
            <p className="text-xs text-center text-destructive mt-2">Upload at least one document to proceed</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

