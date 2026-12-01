import { useState } from 'react';
import { ApiRequestError, searchFlights } from './api';
import type { FlightSearchParams, FlightSearchResponse } from './api';
import { FlightList } from './components/FlightList';
import { SearchForm } from './components/SearchForm';
import { errorMessage } from './errors';
import { formatDate } from './format';

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: FlightSearchResponse }
  | { status: 'error'; error: ApiRequestError };

function App() {
  const [state, setState] = useState<SearchState>({ status: 'idle' });
  const [lastParams, setLastParams] = useState<FlightSearchParams | null>(null);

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

  return (
    <main>
      <h1>SkyMock</h1>
      <SearchForm onSearch={handleSearch} disabled={state.status === 'loading'} />
      <Results state={state} params={lastParams} onRetry={handleRetry} />
    </main>
  );
}

interface ResultsProps {
  state: SearchState;
  params: FlightSearchParams | null;
  onRetry: () => void;
}

function Results({ state, params, onRetry }: ResultsProps) {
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
          <FlightList flights={flights} />
        </>
      );
    }
  }
}

export default App;
