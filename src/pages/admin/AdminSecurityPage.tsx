import React, { useEffect, useState } from 'react';
import { Shield, Activity, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/db/supabase';
import type { AuditLog } from '@/types/types';

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => { setLogs(Array.isArray(data) ? data as AuditLog[] : []); setLoading(false); });
  }, []);

  const SEVERITY_MAP: Record<string, string> = {
    delete: 'bg-destructive/10 text-destructive',
    suspend: 'bg-destructive/10 text-destructive',
    approve: 'bg-primary/10 text-primary',
    reject: 'bg-accent/10 text-accent',
    update: 'bg-muted text-muted-foreground',
    create: 'bg-primary/10 text-primary',
  };

  function getSeverity(action: string) {
    const key = Object.keys(SEVERITY_MAP).find(k => action.toLowerCase().includes(k));
    return key ? SEVERITY_MAP[key] : 'bg-muted text-muted-foreground';
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card><CardContent className="pt-4"><Shield className="w-5 h-5 mb-2 text-primary" /><p className="text-xl font-bold">{logs.length}</p><p className="text-xs text-muted-foreground">Audit Events (last 50)</p></CardContent></Card>
        <Card><CardContent className="pt-4"><Activity className="w-5 h-5 mb-2 text-accent" /><p className="text-xl font-bold">{logs.filter(l => l.action.toLowerCase().includes('suspend') || l.action.toLowerCase().includes('delete')).length}</p><p className="text-xs text-muted-foreground">High-Risk Actions</p></CardContent></Card>
        <Card><CardContent className="pt-4"><AlertTriangle className="w-5 h-5 mb-2 text-destructive" /><p className="text-xl font-bold">0</p><p className="text-xs text-muted-foreground">Security Alerts</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="w-5 h-5 text-primary" />Audit Log</CardTitle></CardHeader>
        <CardContent>
          {loading ? <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Action', 'Entity', 'User', 'IP', 'Time'].map(h => (
                      <th key={h} className="text-left py-3 pr-4 font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => (
                    <tr key={log.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Badge variant="secondary" className={`text-xs ${getSeverity(log.action)}`}>{log.action}</Badge>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground capitalize">{log.entity_type ?? '–'}</td>
                      <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground font-mono">{log.user_id?.slice(0, 8) ?? 'system'}</td>
                      <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground">{log.ip_address ?? '–'}</td>
                      <td className="py-3 whitespace-nowrap text-xs text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logs.length === 0 && <div className="text-center py-8 text-muted-foreground">No audit events yet</div>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
