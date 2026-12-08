import { useRef, useState } from 'react';
import type { SubmitEvent } from 'react';
import { ApiRequestError, createBooking } from '../api';
import type { Booking, Flight } from '../api';
import { errorMessage } from '../errors';
import { formatPrice } from '../format';

const MAX_PASSENGERS = 9; // same limit as the API contract

interface Props {
  flight: Flight;
  onBooked: (booking: Booking) => void;
}

export function BookingForm({ flight, onBooked }: Props) {
  const [email, setEmail] = useState('');
  const [passengers, setPassengers] = useState<string[]>(['']); // one empty name to start
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A ref changes immediately; state only changes on the next render. The ref stops a
  // fast double-click from sending two bookings before the button is disabled.
  const inFlight = useRef(false);

  const maxPassengers = Math.min(MAX_PASSENGERS, flight.available_seats);

  function addPassenger() {
    setPassengers([...passengers, '']);
  }

  function removePassenger(index: number) {
    setPassengers(passengers.filter((_, i) => i !== index));
  }

  function updatePassenger(index: number, value: string) {
    setPassengers(passengers.map((name, i) => (i === index ? value : name)));
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const booking = await createBooking({
        flight_id: flight.flight_id,
        contact_email: email.trim(),
        passengers: passengers.map((name) => ({ full_name: name.trim() })),
      });
      onBooked(booking);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        // The API's SOLD_OUT message says how many seats are left, which is more useful.
        setError(err.code === 'SOLD_OUT' ? err.message : errorMessage(err));
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  if (flight.available_seats === 0) {
    return <p className="form-error">This flight is sold out.</p>;
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <h2>Book this flight</h2>

      <div className="field">
        <label htmlFor="contact-email">Contact email</label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      {passengers.map((name, i) => (
        <div key={i} className="field passenger-row">
          <label htmlFor={`passenger-${i}`}>Passenger {i + 1} full name</label>
          <div className="passenger-input">
            <input
              id={`passenger-${i}`}
              required
              maxLength={100}
              value={name}
              onChange={(e) => updatePassenger(i, e.target.value)}
            />
            {passengers.length > 1 && (
              <button
                type="button"
                className="secondary"
                onClick={() => removePassenger(i)}
                aria-label={`Remove passenger ${i + 1}`}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ))}

      <button
        type="button"
        className="secondary"
        onClick={addPassenger}
        disabled={passengers.length >= maxPassengers}
      >
        + Add passenger
      </button>

      <p className="booking-total">
        Total: <strong>{formatPrice(flight.price_usd * passengers.length)}</strong> for{' '}
        {passengers.length} {passengers.length === 1 ? 'passenger' : 'passengers'}
      </p>

      <button type="submit" disabled={submitting}>
        {submitting ? 'Booking…' : 'Book'}
      </button>

      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}
