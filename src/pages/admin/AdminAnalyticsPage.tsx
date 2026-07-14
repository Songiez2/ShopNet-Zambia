import React from 'react';
import { BarChart2, TrendingUp, Users, Store, Package, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const USER_GROWTH = [
  { month: 'Jan', users: 240 }, { month: 'Feb', users: 380 }, { month: 'Mar', users: 520 },
  { month: 'Apr', users: 690 }, { month: 'May', users: 850 }, { month: 'Jun', users: 1100 },
  { month: 'Jul', users: 1340 },
];

const CATEGORY_DIST = [
  { name: 'Retail', value: 34 }, { name: 'Food', value: 22 }, { name: 'Services', value: 18 },
  { name: 'Electronics', value: 14 }, { name: 'Other', value: 12 },
];

const COLORS = [
  'hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(142,40%,50%)', 'hsl(28,70%,65%)', 'hsl(var(--muted-foreground))',
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Users, label: 'Monthly Active Users', value: '1,340' },
          { icon: Store, label: 'Verified Shops', value: '214' },
          { icon: Package, label: 'Products Listed', value: '3,820' },
          { icon: Globe, label: 'Cities Covered', value: '12' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="pt-4">
                <Icon className="w-5 h-5 mb-2 text-primary" />
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />User Growth (Monthly)</CardTitle></CardHeader>
        <CardContent>
          <div className="w-full min-w-0 overflow-hidden h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={USER_GROWTH} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Bar dataKey="users" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart2 className="w-4 h-4 text-accent" />Shops by Category</CardTitle></CardHeader>
        <CardContent>
          <div className="w-full min-w-0 overflow-hidden h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CATEGORY_DIST} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {CATEGORY_DIST.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Legend layout="horizontal" wrapperStyle={{ paddingTop: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
