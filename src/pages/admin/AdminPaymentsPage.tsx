import React, { useEffect, useState } from 'react';
import { CreditCard, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { adminGetPayments } from '@/lib/api';
import type { Payment } from '@/types/types';

const STATUS_CLASS: Record<string, string> = {
  completed: 'bg-primary/10 text-primary',
  pending: 'bg-accent/10 text-accent',
  failed: 'bg-destructive/10 text-destructive',
  refunded: 'bg-muted text-muted-foreground',
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetPayments().then(p => { setPayments(p); setLoading(false); });
  }, []);

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Card><CardContent className="pt-4"><TrendingUp className="w-5 h-5 mb-2 text-primary" /><p className="text-2xl font-bold">K{totalRevenue.toLocaleString()}</p><p className="text-xs text-muted-foreground">Total Revenue</p></CardContent></Card>
        <Card><CardContent className="pt-4"><CreditCard className="w-5 h-5 mb-2 text-accent" /><p className="text-2xl font-bold">{payments.length}</p><p className="text-xs text-muted-foreground">Transactions</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" />Payment Transactions</CardTitle></CardHeader>
        <CardContent>
          {loading ? <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Reference', 'Type', 'Amount', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground font-mono">{p.reference ?? p.id.slice(0, 8)}</td>
                      <td className="py-3 pr-4 whitespace-nowrap"><Badge variant="secondary" className="capitalize text-xs">{p.type.replace(/_/g, ' ')}</Badge></td>
                      <td className="py-3 pr-4 whitespace-nowrap font-semibold">K{p.amount.toLocaleString()}</td>
                      <td className="py-3 pr-4 whitespace-nowrap"><Badge variant="secondary" className={STATUS_CLASS[p.status] ?? 'bg-muted'}>{p.status}</Badge></td>
                      <td className="py-3 whitespace-nowrap text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {payments.length === 0 && <div className="text-center py-8 text-muted-foreground">No payments yet</div>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
