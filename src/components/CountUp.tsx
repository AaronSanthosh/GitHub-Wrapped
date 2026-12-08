import { useEffect, useState } from 'react';
import { num } from '../lib/format';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function CountUp({ to, delay = 0, duration = 1600, format = num }: {
  to: number;
  delay?: number;
  duration?: number;
  format?: (n: number) => string;
}) {
  const [value, setValue] = useState(() => (reduced() ? to : 0));

  useEffect(() => {
    if (reduced()) return setValue(to);
    let frame = 0;
    let start = 0;
    const timer = window.setTimeout(() => {
      const tick = (t: number) => {
        if (!start) start = t;
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        setValue(Math.round(to * eased));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [to, delay, duration]);

  return <span className="tabular">{format(value)}</span>;
}
