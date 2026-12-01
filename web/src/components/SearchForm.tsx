import { useState } from 'react';
import type { SubmitEvent } from 'react';
import type { AirportCode, FlightSearchParams } from '../api';

const AIRPORTS: AirportCode[] = ['JFK', 'LAX', 'SFO', 'MIA', 'ORD'];

// Synthetic data only exists in this window (see the shared world in CLAUDE.md).
const DATA_START = '2027-03-01';
const DATA_END = '2027-05-31';
const DEFAULT_DATE = '2027-03-15';

type SortOption = NonNullable<FlightSearchParams['sort']>;

interface Props {
  onSearch: (params: FlightSearchParams) => void;
  disabled: boolean;
}

export function SearchForm({ onSearch, disabled }: Props) {
  const [origin, setOrigin] = useState<AirportCode>('JFK');
  const [destination, setDestination] = useState<AirportCode>('LAX');
  const [date, setDate] = useState(DEFAULT_DATE);
  const [sort, setSort] = useState<SortOption>('price');
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (origin === destination) {
      setFormError('Origin and destination must be different.');
      return; // no API call
    }
    setFormError(null);
    onSearch({ origin, destination, date, sort });
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="origin">From</label>
        <select
          id="origin"
          value={origin}
          onChange={(e) => setOrigin(e.target.value as AirportCode)}
        >
          {AIRPORTS.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="destination">To</label>
        <select
          id="destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value as AirportCode)}
        >
          {AIRPORTS.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="date">Date</label>
        <input
          id="date"
          type="date"
          value={date}
          min={DATA_START}
          max={DATA_END}
          required
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="sort">Sort by</label>
        <select
          id="sort"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
        >
          <option value="price">Lowest price</option>
          <option value="departure">Earliest departure</option>
        </select>
      </div>

      <button type="submit" disabled={disabled}>
        {disabled ? 'Searching…' : 'Search'}
      </button>

      {formError && <p className="form-error" role="alert">{formError}</p>}
    </form>
  );
}
