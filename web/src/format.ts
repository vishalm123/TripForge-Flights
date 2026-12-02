const timeFmt = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

const priceFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatTime(iso: string): string {
  return timeFmt.format(new Date(iso));
}

export function formatPrice(usd: number): string {
  return priceFmt.format(usd);
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}
const dateFmt = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** '2027-03-15' -> 'Mar 15, 2027' (the date is treated as UTC, like the data). */
export function formatDate(yyyyMmDd: string): string {
  return dateFmt.format(new Date(`${yyyyMmDd}T00:00:00Z`));
}
