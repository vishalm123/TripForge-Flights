import type { Flight } from '../api';
import { formatDuration, formatPrice, formatTime } from '../format';

const LOW_SEATS = 5;

interface Props {
  flights: Flight[];
}

export function FlightList({ flights }: Props) {
  return (
    <ul className="flight-list">
      {flights.map((f) => (
        <li key={f.flight_id} className="flight-card">
          <div className="flight-main">
            <div className="flight-airline">
              <strong>{f.airline}</strong> · {f.flight_number}
            </div>
            <div className="flight-route">
              {f.origin} {formatTime(f.departure_time)} → {f.destination} {formatTime(f.arrival_time)}
            </div>
            <div className="flight-duration">{formatDuration(f.duration_minutes)}</div>
          </div>
          <div className="flight-side">
            <div className="price">{formatPrice(f.price_usd)}</div>
            {f.available_seats === 0 && <div className="seats-low">Sold out</div>}
            {f.available_seats > 0 && f.available_seats < LOW_SEATS && (
              <div className="seats-low">Only {f.available_seats} left</div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
