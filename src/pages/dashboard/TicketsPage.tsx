import React, { useState, useEffect } from 'react';
import { Ticket, Bus, CalendarDays, QrCode } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getMyBusTickets, getMyEventTickets } from '@/lib/api';
import type { BusTicket, EventTicket } from '@/types/types';

const STATUS_CLASS: Record<string, string> = {
  active: 'bg-primary/10 text-primary',
  used: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
  expired: 'bg-muted text-muted-foreground',
};

export default function TicketsPage() {
  const [busTickets, setBusTickets] = useState<BusTicket[]>([]);
  const [eventTickets, setEventTickets] = useState<EventTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrTicket, setQrTicket] = useState<{ qr: string; name: string } | null>(null);

  useEffect(() => {
    Promise.all([getMyBusTickets(), getMyEventTickets()]).then(([bt, et]) => {
      setBusTickets(bt);
      setEventTickets(et);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-primary" /> My Tickets
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="bus">
            <TabsList className="mb-4">
              <TabsTrigger value="bus">Bus Tickets ({busTickets.length})</TabsTrigger>
              <TabsTrigger value="events">Event Tickets ({eventTickets.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="bus">
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
              ) : busTickets.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Bus className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No bus tickets yet</p>
                </div>
              ) : busTickets.map(ticket => (
                <div key={ticket.id} className="border border-border rounded-xl p-4 mb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Bus className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-semibold text-sm">{ticket.route?.origin} → {ticket.route?.destination}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Seat: {ticket.seat_number} · {ticket.departure_date} {ticket.departure_time}</p>
                      <p className="text-xs text-muted-foreground">Passenger: {ticket.passenger_name}</p>
                      {ticket.route?.operator && <p className="text-xs text-muted-foreground mt-0.5">{ticket.route.operator.name}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={STATUS_CLASS[ticket.status]}>{ticket.status}</Badge>
                      <Button variant="ghost" size="sm" onClick={() => setQrTicket({ qr: ticket.qr_code, name: `Bus Ticket – ${ticket.route?.origin}` })} className="text-primary h-7">
                        <QrCode className="w-3.5 h-3.5 mr-1" /> QR
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="events">
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
              ) : eventTickets.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>No event tickets yet</p>
                </div>
              ) : eventTickets.map(ticket => (
                <div key={ticket.id} className="border border-border rounded-xl p-4 mb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{ticket.event?.title}</p>
                      <p className="text-xs text-muted-foreground">{ticket.ticket_type} · Qty: {ticket.quantity}</p>
                      <p className="text-xs text-muted-foreground">{ticket.event && new Date(ticket.event.starts_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={STATUS_CLASS[ticket.status]}>{ticket.status}</Badge>
                      <Button variant="ghost" size="sm" onClick={() => setQrTicket({ qr: ticket.qr_code, name: ticket.event?.title ?? 'Event Ticket' })} className="text-primary h-7">
                        <QrCode className="w-3.5 h-3.5 mr-1" /> QR
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* QR Dialog */}
      <Dialog open={!!qrTicket} onOpenChange={() => setQrTicket(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-sm text-center">
          <DialogTitle>{qrTicket?.name}</DialogTitle>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="w-48 h-48 bg-white rounded-xl border-4 border-primary flex items-center justify-center p-2">
              <QrCode className="w-32 h-32 text-foreground" />
            </div>
            <p className="text-xs text-muted-foreground font-mono break-all">{qrTicket?.qr}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
