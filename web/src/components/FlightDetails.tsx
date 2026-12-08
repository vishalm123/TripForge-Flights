import { useEffect, useState } from 'react';
import { ApiRequestError, getFlight } from '../api';
import type { Booking, Flight } from '../api';
import { errorMessage } from '../errors';
import { BookingForm } from './BookingForm';
import { formatDuration, formatPrice, formatTime } from '../format';

type DetailsState =
  | { status: 'loading' }
  | { status: 'ready'; flight: Flight }
  | { status: 'error'; error: ApiRequestError };

interface Props {
  flightId: string;
  onBack: () => void;
  onBooked: (booking: Booking) => void;
}

export function FlightDetails({ flightId, onBack, onBooked }: Props) {
    const [state, setState] = useState<DetailsState>({ status: 'loading' });

  useEffect(() => {
    let ignore = false;

    getFlight(flightId)
      .then((flight) => {
        if (!ignore) setState({status:'ready',flight: flight});
      })
      .catch((e: unknown) => {
        if (ignore) return;
        const error = e instanceof ApiRequestError
          ? e
          : new ApiRequestError(0, 'INTERNAL', 'Unexpected error');
        setState({status:'error', error: error});
      });

    return () => {
      ignore = true
    };
  }, [flightId]);

  return (
    <section>
      <button type="button" onClick={onBack}>← Back to results</button>

      {state.status === 'loading' && <p>Loading flight…</p>}

      {state.status === 'error' && (
        <div className="error-box" role="alert">
          <p>
            {state.error.code === 'NOT_FOUND'
                          ? `flight ID ${ flightId } not found.` 
              : errorMessage(state.error)}
          </p>
        </div>
      )}

      {state.status === 'ready' && (
              <article className="flight-card">
                <div className="flight-main">
                    <div className="flight-airline"><strong>{state.flight.airline}</strong> · {state.flight.flight_number}</div>
                      <div className="flight-route">{state.flight.origin} {formatTime(state.flight.departure_time)} to {state.flight.destination}  {formatTime(state.flight.arrival_time)} </div>
                    <div className="flight-duration">{formatDuration(state.flight.duration_minutes)}</div>
                </div>
                <div className="flight-side">
                    <div className="price">{formatPrice(state.flight.price_usd)}</div>
                    <div>{state.flight.available_seats} seats available</div>
                </div>
              </article>
      )}

      {state.status === 'ready' && <BookingForm flight={state.flight} onBooked={onBooked} />}
    </section>
  );
}
