import type { Wrapped } from '../types';
import { demoWrapped } from './demo';

export class WrappedFetchError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

export const DEMO_USER = 'demo';

export async function fetchWrapped(user: string, year: number): Promise<Wrapped> {
  if (user.toLowerCase() === DEMO_USER) {
    await new Promise((r) => setTimeout(r, 1400));
    return demoWrapped(year);
  }

  let res: Response;
  try {
    res = await fetch(`/api/wrapped?user=${encodeURIComponent(user)}&year=${year}`);
  } catch {
    throw new WrappedFetchError('offline', 'Could not reach the server. Check your connection.');
  }

  const body = await res.json().catch(() => null);
  if (!res.ok || !body) {
    throw new WrappedFetchError(body?.error ?? 'unknown', body?.message ?? 'Something broke. Try again.');
  }
  return body as Wrapped;
}
