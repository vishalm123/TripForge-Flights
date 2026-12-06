import type { Booking } from '../api';
import { formatPrice } from '../format';

interface Props {
  booking: Booking;
  onDone: () => void; // back to search
}

export function BookingConfirmation({ booking, onDone }: Props) {
  return (
    <section className="confirmation">
      <h2>Booking confirmed</h2>
      <p className="booking-id">{booking.booking_id}</p>
      <p>Flight {booking.flight_id} · {booking.status}</p>

      <h3>Passengers</h3>
      <ul>
        {booking.passengers.map((p, i) => (
          <li key={i}>{p.full_name}</li>
        ))}
      </ul>

      <p>Total: <strong>{formatPrice(booking.total_price_usd)}</strong></p>
      <p>Contact email: {booking.contact_email}</p>
      <p className="note">Synthetic booking: nothing was charged.</p>

      <button type="button" onClick={onDone}>Search more flights</button>
    </section>
  );
}
