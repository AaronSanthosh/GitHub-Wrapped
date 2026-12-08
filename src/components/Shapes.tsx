import type { CSSProperties } from 'react';

interface ShapeProps {
  className?: string;
  style?: CSSProperties;
  color?: string;
}

export function Starburst({ className, style, color = 'currentColor', points = 14 }: ShapeProps & { points?: number }) {
  const path: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 50 : 36;
    const a = (Math.PI * i) / points - Math.PI / 2;
    path.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={path.join(' ')} fill={color} />
    </svg>
  );
}

export function Sparkle({ className, style, color = 'currentColor' }: ShapeProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0 Z" fill={color} />
    </svg>
  );
}

export function Rings({ className, style, color = 'currentColor', count = 6 }: ShapeProps & { count?: number }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx="50" cy="50" r={48 - i * (44 / count)} fill="none" stroke={color} strokeWidth="1.4" />
      ))}
    </svg>
  );
}

export function Squiggle({ className, style, color = 'currentColor' }: ShapeProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 200 40" aria-hidden="true">
      <path
        d="M0 20 Q12.5 0 25 20 T50 20 T75 20 T100 20 T125 20 T150 20 T175 20 T200 20"
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Stripes({ className, style, color = 'currentColor', count = 9 }: ShapeProps & { count?: number }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x="0" y={(i * 100) / count} width="100" height={100 / count / 2} fill={color} />
      ))}
    </svg>
  );
}

export function Arch({ className, style, color = 'currentColor' }: ShapeProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M0 100 V50 A50 50 0 0 1 100 50 V100 Z" fill={color} />
    </svg>
  );
}
