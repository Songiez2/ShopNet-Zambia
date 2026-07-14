import React, { useState, useEffect } from 'react';
import { Bus, Search, MapPin, ArrowRight, Calendar, Users, Loader2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { getBusRoutes, bookBusTicket } from '@/lib/api';
import type { BusRoute } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

// Simple seat map
function SeatMap({ capacity, onSelect }: { capacity: number; onSelect: (seat: string) => void }) {
  const [selected, setSelected] = useState<string>('');
  const seats = Array.from({ length: capacity }, (_, i) => i + 1);

  return (
    <div>
      <div className="flex justify-between text-xs text-muted-foreground mb-3">
        <span>Driver</span>
        <span>🚌</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 max-h-64 overflow-y-auto">
        {seats.map(s => (
          <button
            key={s}
    onClick={() => { setSelected(String(s)); onSelect(String(s)); }}
            className={`h-10 rounded-lg text-xs font-medium border-2 transition-all ${
              selected === String(s) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border hover:border-primary/60'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1"><div className="w-4 h-4 rounded bg-primary" />Selected</div>
        <div className="flex items-center gap-1"><div className="w-4 h-4 rounded border-2 border-border" />Available</div>
      </div>
    </div>
  );
}

export default function BusTicketsPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [loading, setLoading] = useState(false);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [searched, setSearched] = useState(false);
  const [bookingRoute, setBookingRoute] = useState<BusRoute | null>(null);
  const [seatNum, setSeatNum] = useState<string>('');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  async function handleSearch() {
    if (!origin || !destination) { toast.error('Enter origin and destination'); return; }
    setLoading(true);
    const r = await getBusRoutes({ origin, destination });
    setRoutes(r);
    setSearched(true);
    setLoading(false);
  }

  async function handleBook() {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!bookingRoute || !seatNum) { toast.error('Select a seat'); return; }
    if (!passengerName || !passengerPhone) { toast.error('Enter passenger details'); return; }
    setBookingLoading(true);
    await bookBusTicket({
      route_id: bookingRoute.id,
      seat_number: seatNum,
      departure_date: date,
      departure_time: bookingRoute.departure_times?.[0] ?? '',
      passenger_name: passengerName,
      passenger_phone: passengerPhone,
      amount: bookingRoute.price,
    });
    toast.success('Ticket booked! Check My Tickets for your QR code.');
    setBookingRoute(null);
    navigate('/dashboard/tickets');
    setBookingLoading(false);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Bus className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Bus Tickets</h1>
          <p className="text-sm text-muted-foreground">Search and book intercity bus routes across Zambia</p>
        </div>
      </div>

      {/* Search form */}
      <Card className="mb-6">
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label>From</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="e.g., Lusaka" value={origin} onChange={e => setOrigin(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>To</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="e.g., Livingstone" value={destination} onChange={e => setDestination(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="mb-4">
            <Label>Travel Date</Label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="mt-1 w-full md:w-48" />
          </div>
          <Button onClick={handleSearch} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            <Search className="w-4 h-4 mr-2" /> Search Buses
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : searched && routes.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Bus className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-medium">No buses found for this route</p>
          <p className="text-sm">Try different dates or check your spelling</p>
        </div>
      ) : routes.map(route => (
        <Card key={route.id} className="mb-3">
          <CardContent className="pt-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <p className="font-semibold">{route.operator?.name ?? 'Bus Operator'}</p>
                  <Badge variant="secondary" className="text-xs">Standard</Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{route.origin}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-medium text-foreground">{route.destination}</span>
                </div>
                <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{route.departure_times?.[0] ?? '–'}</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{route.available_seats ?? route.total_seats}/{route.total_seats} seats</span>
                  {route.duration_hours && <span>{route.duration_hours}h</span>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xl font-bold text-primary">K{route.price?.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mb-2">per seat</p>
                <Button size="sm" onClick={() => setBookingRoute(route)} disabled={(route.available_seats ?? route.total_seats) <= 0} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Book Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Booking Dialog */}
      <Dialog open={!!bookingRoute} onOpenChange={() => setBookingRoute(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book Bus Ticket</DialogTitle>
          </DialogHeader>
          {bookingRoute && (
            <div className="space-y-4">
              <div className="bg-muted rounded-xl p-3 text-sm">
                <p className="font-semibold">{bookingRoute.origin} → {bookingRoute.destination}</p>
                <p className="text-muted-foreground">{bookingRoute.operator?.name} · {bookingRoute.departure_times?.[0] ?? '–'} · {date}</p>
                <p className="text-primary font-bold mt-1">K{bookingRoute.price?.toLocaleString()}</p>
              </div>
              <div>
                <Label className="mb-2 block">Select Your Seat</Label>
                <SeatMap capacity={bookingRoute.total_seats} onSelect={setSeatNum} />
              </div>
              <div>
                <Label>Passenger Name</Label>
                <Input className="mt-1" placeholder="Full name" value={passengerName} onChange={e => setPassengerName(e.target.value)} />
              </div>
              <div>
                <Label>Passenger Phone</Label>
                <Input className="mt-1" placeholder="+260..." type="tel" value={passengerPhone} onChange={e => setPassengerPhone(e.target.value)} />
              </div>
              <div className="bg-muted rounded-lg p-3 text-xs text-muted-foreground">
                <strong>Payment:</strong> After booking, pay K{bookingRoute.price?.toLocaleString()} to the bus operator at the terminal. Show your QR ticket for boarding.
              </div>
              <Button onClick={handleBook} disabled={bookingLoading || !seatNum} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                {bookingLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Booking...</> : `Confirm Booking · K${bookingRoute.price?.toLocaleString()}`}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
