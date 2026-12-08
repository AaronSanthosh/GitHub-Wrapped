export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const nf = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const num = (n: number) => nf.format(n);
export const short = (n: number) => (n >= 10000 ? compact.format(n) : nf.format(n));

export function hour(h: number) {
  if (h === 0) return '12 AM';
  if (h === 12) return '12 PM';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

// Dates come in as YYYY-MM-DD. Parse by hand so the user's timezone never shifts the day.
export function day(iso: string, withYear = false) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const base = `${MONTHS[m - 1].slice(0, 3)} ${d}`;
  return withYear ? `${base}, ${y}` : base;
}

export function firstName(name: string | null, login: string) {
  return (name?.trim().split(/\s+/)[0] || login).slice(0, 18);
}

export const plural = (n: number, word: string, many = `${word}s`) => `${num(n)} ${n === 1 ? word : many}`;
