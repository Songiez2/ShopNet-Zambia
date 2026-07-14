import React, { useState, useEffect } from 'react';
import { BadgeCheck, CheckCircle, XCircle, Clock, Eye, Loader2, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { adminGetVerificationRequests, adminApproveVerification, adminRejectVerification } from '@/lib/api';
import type { Verification } from '@/types/types';
import { toast } from 'sonner';

export default function AdminVerificationPage() {
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedV, setSelectedV] = useState<Verification | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    adminGetVerificationRequests().then(v => { setVerifications(v); setLoading(false); });
  }, []);

  async function handleApprove(id: string) {
    setProcessing(id);
    await adminApproveVerification(id);
    setVerifications(prev => prev.map(v => v.id === id ? { ...v, status: 'approved' } : v));
    toast.success('Verification approved! Shop is now verified.');
    setSelectedV(null);
    setProcessing(null);
  }

  async function handleReject(id: string) {
    setProcessing(id);
    await adminRejectVerification(id, 'Documents insufficient or shop does not meet requirements.');
    setVerifications(prev => prev.map(v => v.id === id ? { ...v, status: 'rejected' } : v));
    toast.success('Verification rejected. Shop owner has been notified.');
    setSelectedV(null);
    setProcessing(null);
  }

  const pending = verifications.filter(v => v.status === 'pending');
  const reviewed = verifications.filter(v => v.status !== 'pending');

  function VerificationRow({ v }: { v: Verification }) {
    return (
      <div className="flex items-start justify-between gap-3 py-3 border-b border-border last:border-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-medium text-sm truncate">{v.shop?.name ?? 'Shop'}</p>
            <Badge className={v.status === 'pending' ? 'bg-accent/10 text-accent' : v.status === 'approved' ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'} variant="secondary">
              {v.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">Tier: {v.requested_tier} · {v.duration?.replace('_', ' ')}</p>
          <p className="text-xs text-muted-foreground">{new Date(v.created_at).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setSelectedV(v)}>
            <Eye className="w-3.5 h-3.5 mr-1" /> Review
          </Button>
          {v.status === 'pending' && (
            <>
              <Button variant="ghost" size="sm" className="h-8 text-xs text-primary" onClick={() => handleApprove(v.id)} disabled={!!processing}>
                {processing === v.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
              </Button>
              <Button variant="ghost" size="sm" className="h-8 text-xs text-destructive" onClick={() => handleReject(v.id)} disabled={!!processing}>
                <XCircle className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><BadgeCheck className="w-5 h-5 text-primary" />Verification Management</CardTitle></CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList className="mb-4">
              <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
              <TabsTrigger value="reviewed">Reviewed ({reviewed.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="pending">
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
              ) : pending.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No pending verifications</p>
                </div>
              ) : pending.map(v => <VerificationRow key={v.id} v={v} />)}
            </TabsContent>
            <TabsContent value="reviewed">
              {reviewed.map(v => <VerificationRow key={v.id} v={v} />)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedV} onOpenChange={() => setSelectedV(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Verification Application</DialogTitle>
          </DialogHeader>
          {selectedV && (
            <div className="space-y-4">
              <div className="bg-muted rounded-xl p-4">
                <p className="font-semibold">{selectedV.shop?.name ?? 'Shop'}</p>
                <p className="text-sm text-muted-foreground">Requesting: <strong className="capitalize">{selectedV.requested_tier}</strong> · {selectedV.duration?.replace('_', ' ')}</p>
                <p className="text-sm text-muted-foreground">Amount paid: <strong className="text-primary">K{selectedV.amount_paid?.toLocaleString()}</strong></p>
              </div>
              <div>
                <p className="font-semibold text-sm mb-2 flex items-center gap-2"><FileText className="w-4 h-4" />Submitted Documents</p>
                <div className="space-y-2">
                  {selectedV.documents && Object.entries(selectedV.documents).map(([key, url]) => (
                    <a key={key} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                      <FileText className="w-4 h-4" />{key.replace(/_/g, ' ')}
                    </a>
                  ))}
                </div>
              </div>
              {selectedV.status === 'pending' && (
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1 border-destructive text-destructive hover:bg-destructive/5" onClick={() => handleReject(selectedV.id)} disabled={!!processing}>
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4 mr-1" />}Reject
                  </Button>
                  <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => handleApprove(selectedV.id)} disabled={!!processing}>
                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-1" />}Approve
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
