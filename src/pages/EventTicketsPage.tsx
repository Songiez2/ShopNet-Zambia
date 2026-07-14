import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Ticket, Clock, Filter, Loader2, Tag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getEvents, bookEventTicket } from '@/lib/api';
import type { Event, EventTicketType } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function EventTicketsPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bookingEvent, setBookingEvent] = useState<Event | null>(null);
  const [selectedTicketType, setSelectedTicketType] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeePhone, setAttendeePhone] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    getEvents().then(e => { setEvents(e); setLoading(false); });
  }, []);

  const filtered = events.filter(e =>
    !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.city?.toLowerCase().includes(search.toLowerCase())
  );

  function openBooking(event: Event) {
    if (!isAuthenticated) { navigate('/login'); return; }
    setBookingEvent(event);
    setSelectedTicketType(event.ticket_types?.[0]?.id ?? '');
    setQuantity(1);
    setAttendeeName('');
    setAttendeePhone('');
  }

  async function handleBook() {
    if (!bookingEvent || !selectedTicketType) return;
    if (!attendeeName) { toast.error('Enter attendee name'); return; }
    setBookingLoading(true);
    const ticketType = bookingEvent.ticket_types?.find(t => t.id === selectedTicketType);
    await bookEventTicket({
      event_id: bookingEvent.id,
      ticket_type_id: selectedTicketType,
      ticket_type: ticketType?.name ?? 'General',
      quantity,
      attendee_name: attendeeName,
      attendee_phone: attendeePhone,
      amount: (ticketType?.price ?? 0) * quantity,
    });
    toast.success('Tickets booked! Check My Tickets for your QR code.');
    setBookingEvent(null);
    navigate('/dashboard/tickets');
    setBookingLoading(false);
  }

  const selectedTT = bookingEvent?.ticket_types?.find(t => t.id === selectedTicketType);
  const totalPrice = (selectedTT?.price ?? 0) * quantity;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Event Tickets</h1>
          <p className="text-sm text-muted-foreground">Discover and book tickets for events across Zambia</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-10" placeholder="Search events by name or city..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-medium">No upcoming events found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(event => {
            const minPrice = event.ticket_types?.length ? Math.min(...event.ticket_types.map(t => t.price)) : null;
            const startDate = new Date(event.starts_at);
            return (
              <Card key={event.id} className="overflow-hidden h-full flex flex-col">
                {event.image_url && (
                  <div className="aspect-[16/7] overflow-hidden bg-muted">
                    <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <CardContent className="pt-4 flex flex-col flex-1">
                  <div className="flex-1">
                    <h3 className="font-bold text-base mb-2 text-balance">{event.title}</h3>
                    <div className="space-y-1.5 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-2"><Calendar className="w-4 h-4 shrink-0" />{startDate.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      {event.starts_at && <div className="flex items-center gap-2"><Clock className="w-4 h-4 shrink-0" />{startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>}
                      {event.venue && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 shrink-0" />{event.venue}{event.city ? `, ${event.city}` : ''}</div>}
                    </div>
                    {event.ticket_types && event.ticket_types.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {event.ticket_types.map(t => (
                          <Badge key={t.id} variant="secondary" className="text-xs">
                            <Tag className="w-2.5 h-2.5 mr-1" />{t.name}: K{t.price.toLocaleString()}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    {minPrice !== null ? (
                      <p className="text-sm"><span className="text-xs text-muted-foreground">From </span><span className="text-primary font-bold">K{minPrice.toLocaleString()}</span></p>
                    ) : <p className="text-sm text-muted-foreground">Free entry</p>}
                    <Button size="sm" onClick={() => openBooking(event)} className="bg-primary text-primary-foreground hover:bg-primary/90">Get Tickets</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Booking Dialog */}
      <Dialog open={!!bookingEvent} onOpenChange={() => setBookingEvent(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book Tickets</DialogTitle>
          </DialogHeader>
          {bookingEvent && (
            <div className="space-y-4">
              <div className="bg-muted rounded-xl p-3">
                <p className="font-semibold">{bookingEvent.title}</p>
                <p className="text-sm text-muted-foreground">{new Date(bookingEvent.starts_at).toLocaleDateString()} · {bookingEvent.venue}</p>
              </div>
              {bookingEvent.ticket_types && bookingEvent.ticket_types.length > 0 && (
                <div>
                  <Label className="mb-2 block">Ticket Type</Label>
                  <RadioGroup value={selectedTicketType} onValueChange={setSelectedTicketType}>
                    <div className="space-y-2">
                      {bookingEvent.ticket_types.map(t => (
                        <Label key={t.id} htmlFor={t.id} className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer ${selectedTicketType === t.id ? 'border-primary bg-primary/5' : 'border-border'}`}>
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value={t.id} id={t.id} />
                            <div>
                              <p className="font-medium text-sm">{t.name}</p>
                              {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
                            </div>
                          </div>
                          <span className="font-bold text-primary">K{t.price.toLocaleString()}</span>
                        </Label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              )}
              <div>
                <Label>Quantity</Label>
                <div className="flex items-center gap-3 mt-1">
                  <Button variant="outline" size="icon" className="h-8 w-8 border-border" onClick={() => setQuantity(q => Math.max(1, q - 1))}>–</Button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <Button variant="outline" size="icon" className="h-8 w-8 border-border" onClick={() => setQuantity(q => Math.min(10, q + 1))}>+</Button>
                </div>
              </div>
              <div>
                <Label>Your Name</Label>
                <Input className="mt-1" value={attendeeName} onChange={e => setAttendeeName(e.target.value)} />
              </div>
              <div>
                <Label>Your Phone</Label>
                <Input className="mt-1" type="tel" value={attendeePhone} onChange={e => setAttendeePhone(e.target.value)} />
              </div>
              <div className="bg-muted rounded-lg p-3 text-xs text-muted-foreground">
                <strong>Payment:</strong> Pay K{totalPrice.toLocaleString()} at the event entrance or via MTN/Airtel Money. Show your QR code at the door.
              </div>
              <Button onClick={handleBook} disabled={bookingLoading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                {bookingLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Booking...</> : `Confirm Booking · K${totalPrice.toLocaleString()}`}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
