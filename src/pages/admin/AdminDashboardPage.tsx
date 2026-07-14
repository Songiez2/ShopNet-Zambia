import React, { useState, useEffect } from 'react';
import { Users, Store, Package, CreditCard, TrendingUp, Flag, BadgeCheck, Activity, Sparkles, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminGetStats } from '@/lib/api';
import type { AdminStats } from '@/types/types';

const REVENUE_DATA = [
  { month: 'Jan', revenue: 12400 }, { month: 'Feb', revenue: 18200 }, { month: 'Mar', revenue: 15800 },
  { month: 'Apr', revenue: 22400 }, { month: 'May', revenue: 28900 }, { month: 'Jun', revenue: 32100 },
  { month: 'Jul', revenue: 35600 },
];

const AI_SUGGESTIONS = [
  'Show top 10 shops by views', 'Revenue this month', 'Pending verifications', 'Expired subscriptions today',
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    adminGetStats().then(s => { setStats(s); setLoading(false); });
  }, []);

  async function handleAiQuery(query?: string) {
    const q = query || aiQuery;
    if (!q) return;
    setAiLoading(true);
    setAiQuery(q);
    // Simulated AI response — in production connect to AI Edge Function
    await new Promise(r => setTimeout(r, 1000));
    const responses: Record<string, string> = {
      'Show top 10 shops by views': 'Top shops by views: 1. Lusaka Electronics (12,400 views), 2. Zambia Fresh Farm (9,200), 3. Copper Motors (8,100), 4. Kafue Hardware (7,200), 5. Copperbelt Wholesale (6,800)...',
      'Revenue this month': `Platform revenue this month: K${(32100).toLocaleString()}. Breakdown: Verification fees K18,200, Premium subscriptions K9,100, Ad campaigns K4,800.`,
      'Pending verifications': `There are ${stats?.pending_verifications ?? 12} pending verification applications. Oldest application: 3 days ago.`,
      'Expired subscriptions today': `5 subscriptions expired today. Shops affected: Mama's Kitchen, Lusaka Cars, Style Hub, Tech World, Premier Lodge.`,
    };
    setAiResponse(responses[q] ?? `Showing results for "${q}": Data analysis in progress. Connect to AI backend for real-time insights.`);
    setAiLoading(false);
  }

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats?.total_users, color: 'text-primary' },
    { icon: Store, label: 'Total Shops', value: stats?.total_shops, color: 'text-accent' },
    { icon: Package, label: 'Products Listed', value: stats?.total_products, color: 'text-primary' },
    { icon: CreditCard, label: 'Revenue (ZMW)', value: stats ? `K${stats.total_revenue.toLocaleString()}` : null, color: 'text-accent' },
    { icon: BadgeCheck, label: 'Pending Verifications', value: stats?.pending_verifications, color: 'text-primary' },
    { icon: Flag, label: 'Reported Content', value: stats?.pending_reports, color: 'text-destructive' },
  ];

  return (
    <div className="space-y-6">
      <div className="hidden md:flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm">ShopNet Zambia platform overview</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs text-muted-foreground">Platform Active</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {statCards.map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="pt-4">
                <Icon className={`w-5 h-5 mb-2 ${s.color}`} />
                {loading ? <Skeleton className="h-7 w-20 mb-1" /> : <p className="text-2xl font-bold">{s.value ?? '–'}</p>}
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Monthly Revenue (ZMW)</CardTitle></CardHeader>
        <CardContent>
          <div className="w-full min-w-0 overflow-hidden h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={REVENUE_DATA} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} formatter={(v: number) => [`K${v.toLocaleString()}`, 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* AI Assistant */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Sparkles className="w-4 h-4 text-accent" />AI Admin Assistant</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-3">
            <Input
              value={aiQuery}
              onChange={e => setAiQuery(e.target.value)}
              placeholder="Ask anything: 'Show top shops', 'Revenue today'..."
              onKeyDown={e => e.key === 'Enter' && handleAiQuery()}
              className="flex-1"
            />
            <Button onClick={() => handleAiQuery()} disabled={aiLoading || !aiQuery} className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
              {aiLoading ? <Activity className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {AI_SUGGESTIONS.map(s => (
              <button key={s} onClick={() => handleAiQuery(s)} className="text-xs bg-muted hover:bg-primary/10 hover:text-primary px-3 py-1.5 rounded-full transition-colors">
                {s}
              </button>
            ))}
          </div>
          {aiResponse && (
            <div className="bg-muted rounded-xl p-4 text-sm text-foreground">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <p>{aiResponse}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
