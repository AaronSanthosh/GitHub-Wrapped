import { useState, type PointerEvent } from 'react';
import type { Wrapped } from '../types';
import { CountUp } from '../components/CountUp';
import { Arch, Sparkle } from '../components/Shapes';
import { MONTHS, WEEKDAYS, day, hour, num, plural } from '../lib/format';
import { d, vars } from './util';

/** Reads a numeric data attribute from whatever element is under the pointer. */
const pick = (e: PointerEvent<Element>, attr: string) => {
  const v = (e.target as Element).closest(`[${attr}]`)?.getAttribute(attr);
  return v == null ? null : Number(v);
};

export function Months({ data }: { data: Wrapped }) {
  const top = data.topMonth!;
  const [sel, setSel] = useState(top);
  const max = Math.max(...data.months, 1);
  const choose = (e: PointerEvent<HTMLDivElement>) => {
    const m = pick(e, 'data-m');
    if (m !== null) setSel(m);
  };

  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Peak season</p>
        <h2 className="headline rise" style={d(250)}>
          <span className="hl">{MONTHS[top]}</span> was your month.
        </h2>
        <p className="sub rise after" style={d(1400)}>
          {plural(data.months[sel], 'contribution')} in {MONTHS[sel]}
          {sel === top ? ' alone.' : '.'}
        </p>
        <p className="caption rise after" style={d(1700)}>
          Tap a month to see it.
        </p>
      </div>
      <div className="months" data-interactive onPointerMove={choose} onPointerDown={choose}>
        {data.months.map((v, i) => (
          <div key={i} data-m={i} className={`months__col${i === top ? ' is-top' : ''}${i === sel ? ' is-sel' : ''}`}>
            <span className="months__track">
              <span className="months__bar" style={d(500 + i * 60, { '--h': `${Math.max(2, (v / max) * 100)}%` })}>
                {i === sel && (
                  <span key={sel} className="months__tag pop" style={d(sel === top ? 1300 : 0)}>
                    {num(v)}
                  </span>
                )}
              </span>
            </span>
            <span className="months__label">{MONTHS[i][0]}</span>
          </div>
        ))}
      </div>
      <Arch className="deco" style={{ top: '-12%', right: '-18%', width: 'calc(58 * var(--u))', color: 'var(--accent)', opacity: 0.9 }} />
    </div>
  );
}

function levels(calendar: number[]) {
  const nonZero = calendar.filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p: number) => nonZero[Math.floor(p * (nonZero.length - 1))] ?? 1;
  const [a, b, c] = [q(0.25), q(0.5), q(0.75)];
  return (v: number) => (v === 0 ? 0 : v <= a ? 1 : v <= b ? 2 : v <= c ? 3 : 4);
}

function Heatmap({ data, sel, onSelect }: { data: Wrapped; sel: number | null; onSelect: (i: number | null) => void }) {
  const start = new Date(`${data.calendarStart}T00:00:00Z`);
  const offset = start.getUTCDay();
  const level = levels(data.calendar);
  const dayIndex = (iso: string | null) =>
    iso ? Math.round((Date.parse(`${iso}T00:00:00Z`) - start.getTime()) / 86400000) : -1;
  const s0 = dayIndex(data.streak.start);
  const s1 = dayIndex(data.streak.end);
  const HALF = 27; // weeks per row, so the year folds into two bands
  const choose = (e: PointerEvent<HTMLDivElement>) => {
    const i = pick(e, 'data-i');
    if (i !== null) onSelect(i);
  };

  return (
    <div
      className="heatmap"
      data-interactive
      onPointerMove={choose}
      onPointerDown={choose}
      onPointerLeave={() => onSelect(null)}
    >
      {data.calendar.map((v, i) => {
        const col = Math.floor((i + offset) / 7);
        const row = (i + offset) % 7;
        const band = col >= HALF ? 1 : 0;
        const inStreak = data.streak.length > 1 && i >= s0 && i <= s1;
        return (
          <i
            key={i}
            data-i={i}
            className={`heatmap__cell l${level(v)}${inStreak ? ' is-streak' : ''}${i === sel ? ' is-sel' : ''}`}
            style={vars({
              gridColumn: col - band * HALF + 1,
              gridRow: row + 1 + band * 8,
              '--d': `${600 + col * 22}ms`,
            })}
          />
        );
      })}
    </div>
  );
}

export function Streak({ data }: { data: Wrapped }) {
  const s = data.streak;
  const long = s.length >= 2;
  const [sel, setSel] = useState<number | null>(null);
  const selDate =
    sel === null ? null : new Date(Date.parse(`${data.calendarStart}T00:00:00Z`) + sel * 86400000).toISOString();

  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>{long ? 'Longest streak' : 'Your best day'}</p>
        <div className="mega mega--md pop" style={d(250)}>
          {long ? <CountUp to={s.length} delay={300} /> : <CountUp to={data.bestDay.count} delay={300} />}
          <span className="mega__unit">{long ? 'days' : 'in a day'}</span>
        </div>
        <p className="sub rise" style={d(500)}>
          {long
            ? `${day(s.start!)} to ${day(s.end!)}. ${s.length >= 7 ? 'No days off.' : 'Locked in.'}`
            : `${day(data.bestDay.date!)} hit different.`}
        </p>
        <p className="caption rise after" style={d(1500)}>
          {selDate ? (
            <strong>
              {day(selDate)}: {plural(data.calendar[sel!], 'contribution')}
            </strong>
          ) : (
            `Every square is a day of ${data.year}. Tap one to see it.`
          )}
        </p>
      </div>
      <Heatmap data={data} sel={sel} onSelect={setSel} />
    </div>
  );
}

function RadialClock({
  hours,
  peak,
  sel,
  onSelect,
}: {
  hours: number[];
  peak: number;
  sel: number | null;
  onSelect: (h: number | null) => void;
}) {
  const max = Math.max(...hours, 1);
  const r0 = 44;
  const shown = sel ?? peak;
  const choose = (e: PointerEvent<SVGSVGElement>) => {
    const h = pick(e, 'data-h');
    if (h !== null) onSelect(h);
  };

  return (
    <svg
      className="clock pop"
      style={d(500)}
      viewBox="0 0 200 200"
      data-interactive
      onPointerMove={choose}
      onPointerDown={choose}
      onPointerLeave={() => onSelect(null)}
    >
      <circle cx="100" cy="100" r={r0 - 6} className="clock__face" />
      {hours.map((v, h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
        const len = 6 + (v / max) * 46;
        const at = (r: number) => [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
        const [x1, y1] = at(r0);
        const [x2, y2] = at(r0 + len);
        const [hx, hy] = at(r0 + 54);
        return (
          <g key={h} data-h={h}>
            {/* a wide invisible wedge so each hour is easy to hit */}
            <line x1={x1} y1={y1} x2={hx} y2={hy} className="clock__hit" />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={`clock__bar${h === peak ? ' is-peak' : ''}${h === sel ? ' is-sel' : ''}`}
              style={d(600 + h * 40)}
            />
          </g>
        );
      })}
      {[0, 6, 12, 18].map((h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
        return (
          <text key={h} x={100 + Math.cos(a) * 31} y={100 + Math.sin(a) * 31 + 2.5} className="clock__tick">
            {h === 0 ? '12a' : h === 6 ? '6a' : h === 12 ? '12p' : '6p'}
          </text>
        );
      })}
      <text x="100" y="99" className="clock__center">
        {hour(shown)}
      </text>
      <text x="100" y="111" className="clock__count">
        {plural(hours[shown], 'commit')}
      </text>
    </svg>
  );
}

export function Clock({ data }: { data: Wrapped }) {
  const wd = data.topWeekday;
  const peak = data.peakHour;
  const [sel, setSel] = useState<number | null>(null);
  const vibe =
    peak === null
      ? ''
      : peak >= 22 || peak <= 3
        ? 'Certified night owl.'
        : peak <= 9
          ? 'Up before everyone else.'
          : peak <= 17
            ? 'Business hours, but make it code.'
            : 'After hours is your hours.';

  if (peak === null) {
    const max = Math.max(...data.weekdays, 1);
    return (
      <div className="slide__body">
        <div className="slide__text">
          <p className="kicker rise" style={d(100)}>Your rhythm</p>
          <h2 className="headline rise" style={d(250)}>
            <span className="hl">{WEEKDAYS[wd!]}s</span> were your thing.
          </h2>
        </div>
        <div className="weekdays">
          {data.weekdays.map((v, i) => (
            <div key={i} className={`weekdays__row${i === wd ? ' is-top' : ''}`}>
              <span>{WEEKDAYS[i].slice(0, 3)}</span>
              <span className="weekdays__bar" style={d(500 + i * 90, { '--w': `${Math.max(3, (v / max) * 100)}%` })} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Prime time</p>
        <h2 className="headline rise" style={d(250)}>
          You shipped the most at <span className="hl">{hour(peak)}</span>.
        </h2>
        <p className="sub rise after" style={d(1600)}>
          {vibe} {wd !== null && `${WEEKDAYS[wd]}s were your busiest day.`}
        </p>
        <p className="caption rise after" style={d(1800)}>
          Tap the clock to check any hour. Based on your latest {num(data.hourSample)} public commits.
        </p>
      </div>
      <RadialClock hours={data.hours} peak={peak} sel={sel} onSelect={setSel} />
      <Sparkle className="deco deco--spin clock__spark" style={{ width: 'calc(7 * var(--u))', color: 'var(--accent)' }} />
    </div>
  );
}
