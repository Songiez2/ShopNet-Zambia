import React, { useEffect, useState } from 'react';
import { Flag, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { adminGetReports, resolveReport } from '@/lib/api';
import type { Report } from '@/types/types';
import { toast } from 'sonner';

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetReports().then(r => { setReports(r); setLoading(false); });
  }, []);

  async function handleAction(id: string, action: 'resolved' | 'dismissed') {
    await resolveReport(id, action);
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
    toast.success(`Report ${action}`);
  }

  const pending = reports.filter(r => r.status === 'pending');
  const reviewed = reports.filter(r => r.status !== 'pending');

  function ReportRow({ r }: { r: Report }) {
    return (
      <div className="flex items-start justify-between gap-3 py-3 border-b border-border last:border-0">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <Badge variant="secondary" className="capitalize text-xs">{r.target_type}</Badge>
            <Badge variant="secondary" className={r.status === 'pending' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}>{r.status}</Badge>
          </div>
          <p className="text-sm font-medium">{r.reason}</p>
          {r.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{r.description}</p>}
          <p className="text-xs text-muted-foreground mt-1">{new Date(r.created_at).toLocaleDateString()}</p>
        </div>
        {r.status === 'pending' && (
          <div className="flex gap-1 shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => handleAction(r.id, 'resolved')}>
              <CheckCircle className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => handleAction(r.id, 'dismissed')}>
              <XCircle className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Flag className="w-5 h-5 text-destructive" />Reports</CardTitle></CardHeader>
      <CardContent>
        <Tabs defaultValue="pending">
          <TabsList className="mb-4">
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="reviewed">Reviewed ({reviewed.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="pending">
            {loading ? <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
              : pending.length === 0 ? <div className="text-center py-8 text-muted-foreground">No pending reports</div>
              : pending.map(r => <ReportRow key={r.id} r={r} />)}
          </TabsContent>
          <TabsContent value="reviewed">
            {reviewed.length === 0 ? <div className="text-center py-8 text-muted-foreground">No reviewed reports</div>
              : reviewed.map(r => <ReportRow key={r.id} r={r} />)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
