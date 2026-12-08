import { useState } from 'react';
import { ApiRequestError, searchFlights } from './api';
import type { Booking, FlightSearchParams, FlightSearchResponse } from './api';
import { BookingConfirmation } from './components/BookingConfirmation';
import { FlightDetails } from './components/FlightDetails';
import { FlightList } from './components/FlightList';
import { SearchForm } from './components/SearchForm';
import { errorMessage } from './errors';
import { formatDate } from './format';

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: FlightSearchResponse }
  | { status: 'error'; error: ApiRequestError };

type View =
  | { name: 'search' }
  | { name: 'flight'; flightId: string }
  | { name: 'booked'; booking: Booking };

function App() {
  const [state, setState] = useState<SearchState>({ status: 'idle' });
  const [lastParams, setLastParams] = useState<FlightSearchParams | null>(null);
  const [view, setView] = useState<View>({ name: 'search' });

  async function handleSearch(params: FlightSearchParams) {
    setLastParams(params);
    setState({ status: 'loading' });
    try {
      const data = await searchFlights(params);
      setState({ status: 'success', data });
    } catch (e) {
      const error =
        e instanceof ApiRequestError
          ? e
          : new ApiRequestError(0, 'INTERNAL', 'Unexpected error');
      setState({ status: 'error', error });
    }
  }

  function handleRetry() {
    if (lastParams) void handleSearch(lastParams);
  }

  function handleBookingDone() {
    setView({ name: 'search' });
    // Seat counts in the old results are now stale, so refresh them.
    if (lastParams) void handleSearch(lastParams);
  }

  return (
    <main>
      <h1>SkyMock</h1>

      {view.name === 'search' && (
        <>
          <SearchForm onSearch={handleSearch} disabled={state.status === 'loading'} />
          <Results
            state={state}
            params={lastParams}
            onRetry={handleRetry}
            onSelect={(flightId) => setView({ name: 'flight', flightId })}
          />
        </>
      )}

      {view.name === 'flight' && (
        <FlightDetails
          flightId={view.flightId}
          onBack={() => setView({ name: 'search' })}
          onBooked={(booking) => setView({ name: 'booked', booking })}
        />
      )}

      {view.name === 'booked' && (
        <BookingConfirmation booking={view.booking} onDone={handleBookingDone} />
      )}
    </main>
  );
}

interface ResultsProps {
  state: SearchState;
  params: FlightSearchParams | null;
  onRetry: () => void;
  onSelect: (flightId: string) => void;
}

function Results({ state, params, onRetry, onSelect }: ResultsProps) {
  switch (state.status) {
    case 'idle':
      return <p>Choose a route and date, then search.</p>;

    case 'loading':
      return <p>Searching…</p>;

    case 'error':
      return (
        <div className="error-box" role="alert">
          <p>{errorMessage(state.error)}</p>
          <button type="button" onClick={onRetry}>Try again</button>
        </div>
      );

    case 'success': {
      const flights = state.data.data;
      const total = state.data.pagination.total;

      if (flights.length === 0) {
        const route = params ? `from ${params.origin} to ${params.destination}` : '';
        const when = params?.date ? ` on ${formatDate(params.date)}` : '';
        return <p>No flights {route}{when}. Try another date.</p>;
      }

      return (
        <>
          <p>{total} {total === 1 ? 'flight' : 'flights'} found</p>
          <FlightList flights={flights} onSelect={onSelect} />
        </>
      );
    }
  }
}

export default App;
