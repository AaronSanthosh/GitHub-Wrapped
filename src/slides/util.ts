import type { CSSProperties } from 'react';

/** Animation delay for staggered entrances. */
export const d = (ms: number, extra: Record<string, string | number> = {}) =>
  ({ '--d': `${ms}ms`, ...extra }) as CSSProperties;

export const vars = (v: Record<string, string | number>) => v as CSSProperties;
