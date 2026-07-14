import React from 'react';
import { BarChart2, Eye, Users, TrendingUp, Share2, Phone, MessageCircle, Mail, MousePointer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const MONTHLY_VIEWS = [
  { month: 'Jan', views: 120 }, { month: 'Feb', views: 180 }, { month: 'Mar', views: 240 },
  { month: 'Apr', views: 190 }, { month: 'May', views: 320 }, { month: 'Jun', views: 410 },
  { month: 'Jul', views: 380 },
];

const LEADS = [
  { day: 'Mon', whatsapp: 12, phone: 5, email: 2 },
  { day: 'Tue', whatsapp: 18, phone: 8, email: 3 },
  { day: 'Wed', whatsapp: 9, phone: 3, email: 1 },
  { day: 'Thu', whatsapp: 22, phone: 10, email: 5 },
  { day: 'Fri', whatsapp: 30, phone: 12, email: 4 },
  { day: 'Sat', whatsapp: 25, phone: 9, email: 2 },
  { day: 'Sun', whatsapp: 14, phone: 4, email: 1 },
];

export default function SellerAnalyticsPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold hidden md:block">Analytics</h2>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Eye, label: 'Total Views', value: '2,840', change: '+12%' },
          { icon: Share2, label: 'Shares', value: '142', change: '+8%' },
          { icon: Users, label: 'Followers', value: '98', change: '+23' },
          { icon: MousePointer, label: 'Total Leads', value: '234', change: '+18%' },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="pt-4">
                <Icon className="w-4 h-4 text-primary mb-2" />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xs text-primary mt-1">{stat.change} this month</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Views chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Profile Views (Last 7 months)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full min-w-0 overflow-hidden h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_VIEWS} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Line type="monotone" dataKey="views" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Leads breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-primary" /> Daily Leads This Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full min-w-0 overflow-hidden h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={LEADS} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Bar dataKey="whatsapp" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} name="WhatsApp" />
                <Bar dataKey="phone" fill="hsl(var(--accent))" radius={[2, 2, 0, 0]} name="Phone" />
                <Bar dataKey="email" fill="hsl(var(--chart-3))" radius={[2, 2, 0, 0]} name="Email" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-2 justify-center text-xs">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-primary" /><span>WhatsApp</span></div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-accent" /><span>Phone</span></div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-info" /><span className="text-muted-foreground">Email</span></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
