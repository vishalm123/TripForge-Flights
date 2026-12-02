// ---------- Types (mirror docs/openapi.yaml) ----------
export type AirportCode = "JFK" | "LAX" | "SFO" | "MIA" | "ORD";

export interface Flight {
  flight_id: string;
  airline: string;
  airline_code: string;
  flight_number: string;
  origin: AirportCode;
  destination: AirportCode;
  departure_time: string;
  arrival_time: string;
  duration_minutes: number;
  price_usd: number;
  available_seats: number;
  is_synthetic: true;
}

export interface Pagination {
  limit: number;
  offset: number;
  total: number;
}

export interface FlightSearchResponse {
  data: Flight[];
  pagination: Pagination;
}

export type ErrorCode = "VALIDATION_ERROR" | "BAD_REQUEST" | "NOT_FOUND" | "SOLD_OUT" | "UNAVAILABLE" | "INTERNAL";

export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: { field: string; issue: string }[];
  };
}

export interface FlightSearchParams {
  origin: AirportCode;
  destination: AirportCode;
  date?: string;                  // 'YYYY-MM-DD'
  sort?: 'price' | 'departure';
  max_price?: number;
  limit?: number;
  offset?: number;
}

export interface Passenger {
  full_name: string;
}

export interface BookingRequest {
  flight_id: string;
  contact_email: string;
  passengers: Passenger[];
}

export interface Booking {
  booking_id: string;
  flight_id: string;
  seats: number;
  total_price_usd: number;
  status: 'CONFIRMED' | 'CANCELLED';
  contact_email: string;
  passengers: Passenger[];
  created_at: string;
  is_synthetic: true;
}

// ---------- Error class ----------
export class ApiRequestError extends Error {
  status: number;
  code: ErrorCode | 'NETWORK';
  details: ApiErrorBody['error']['details'];

  constructor(status: number, code: ErrorCode | 'NETWORK', message: string, details?: ApiErrorBody['error']['details']) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// ---------- Shared fetch helper (not exported) ----------
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiRequestError(0, 'NETWORK', 'Cannot reach the server');
  }

  if (!res.ok) {
    let body: ApiErrorBody | undefined;
    try {
      body = (await res.json()) as ApiErrorBody;
    } catch {
      body = undefined;           // not JSON, e.g. a proxy error page
    }
    throw new ApiRequestError(
      res.status,
      body?.error.code ?? 'INTERNAL',
      body?.error.message ?? `Request failed (${res.status})`,
      body?.error.details,
    );
  }

  return (await res.json()) as T;
}

// ---------- Public API ----------
export function searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) qs.set(key, String(value));
  }
  return request<FlightSearchResponse>(`/api/flights?${qs.toString()}`);
}

export function getFlight(id: string): Promise<Flight> {
  return request<Flight>(`/api/flights/${encodeURIComponent(id)}`);
}

export function createBooking(body: BookingRequest): Promise<Booking> {
  return request<Booking>('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}