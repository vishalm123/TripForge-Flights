import type { ApiRequestError } from './api';

/** Turns an API error into text that is safe and useful to show to users. */
export function errorMessage(err: ApiRequestError): string {
  switch (err.code) {
    case 'VALIDATION_ERROR':
    case 'BAD_REQUEST': {
      const first = err.details?.[0];
      return first ? `Please check ${first.field}: ${first.issue}.` : err.message;
    }
    case 'NOT_FOUND':
      return 'We could not find what you were looking for.';
    case 'SOLD_OUT':
      return 'Sorry, there are not enough seats left on this flight.';
    case 'UNAVAILABLE':
    case 'INTERNAL':
    case 'NETWORK':
      return 'The flight service is having trouble right now. Please try again.';
    default: {
      const unreachable: never = err.code;
      return unreachable;
    }
  }
}
