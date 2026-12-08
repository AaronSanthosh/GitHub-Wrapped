import type { Wrapped } from '../types';
import { CountUp } from '../components/CountUp';
import { Arch, Sparkle } from '../components/Shapes';
import { MONTHS, WEEKDAYS, day, hour, num } from '../lib/format';
import { d, vars } from './util';

export function Months({ data }: { data: Wrapped }) {
  const top = data.topMonth!;
  const max = Math.max(...data.months, 1);
  return (
    <div className="slide__body">
      <p className="kicker rise" style={d(100)}>Peak season</p>
      <h2 className="headline rise" style={d(250)}>
        <span className="hl">{MONTHS[top]}</span> was your month.
      </h2>
      <div className="months">
        {data.months.map((v, i) => (
          <div key={i} className={`months__col${i === top ? ' is-top' : ''}`}>
            <span className="months__track">
              <span className="months__bar" style={d(500 + i * 60, { '--h': `${Math.max(2, (v / max) * 100)}%` })}>
                {i === top && (
                  <span className="months__tag pop" style={d(1300)}>
                    {num(v)}
                  </span>
                )}
              </span>
            </span>
            <span className="months__label">{MONTHS[i][0]}</span>
          </div>
        ))}
      </div>
      <p className="sub rise" style={d(1400)}>
        {num(data.months[top])} contributions in {MONTHS[top]} alone.
      </p>
      <Arch className="deco" style={{ top: '-12%', right: '-18%', width: '58cqw', color: 'var(--accent)', opacity: 0.9 }} />
    </div>
  );
}

function levels(calendar: number[]) {
  const nonZero = calendar.filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p: number) => nonZero[Math.floor(p * (nonZero.length - 1))] ?? 1;
  const [a, b, c] = [q(0.25), q(0.5), q(0.75)];
  return (v: number) => (v === 0 ? 0 : v <= a ? 1 : v <= b ? 2 : v <= c ? 3 : 4);
}

function Heatmap({ data }: { data: Wrapped }) {
  const start = new Date(`${data.calendarStart}T00:00:00Z`);
  const offset = start.getUTCDay();
  const level = levels(data.calendar);
  const dayIndex = (iso: string | null) =>
    iso ? Math.round((Date.parse(`${iso}T00:00:00Z`) - start.getTime()) / 86400000) : -1;
  const s0 = dayIndex(data.streak.start);
  const s1 = dayIndex(data.streak.end);
  const HALF = 27; // weeks per row, so the year folds into two bands

  return (
    <div className="heatmap" aria-hidden="true">
      {data.calendar.map((v, i) => {
        const col = Math.floor((i + offset) / 7);
        const row = (i + offset) % 7;
        const band = col >= HALF ? 1 : 0;
        const inStreak = data.streak.length > 1 && i >= s0 && i <= s1;
        return (
          <i
            key={i}
            className={`heatmap__cell l${level(v)}${inStreak ? ' is-streak' : ''}`}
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
  return (
    <div className="slide__body">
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
      <Heatmap data={data} />
      <p className="caption rise" style={d(1500)}>
        Every square is a day of {data.year}{long ? '. The bright ones are your streak.' : '.'}
      </p>
    </div>
  );
}

function RadialClock({ hours, peak }: { hours: number[]; peak: number }) {
  const max = Math.max(...hours, 1);
  const r0 = 44;
  return (
    <svg className="clock pop" style={d(500)} viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r={r0 - 6} className="clock__face" />
      {hours.map((v, h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
        const len = 6 + (v / max) * 46;
        const x1 = 100 + Math.cos(a) * r0;
        const y1 = 100 + Math.sin(a) * r0;
        const x2 = 100 + Math.cos(a) * (r0 + len);
        const y2 = 100 + Math.sin(a) * (r0 + len);
        return (
          <line
            key={h}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className={`clock__bar${h === peak ? ' is-peak' : ''}`}
            style={d(600 + h * 40)}
          />
        );
      })}
      {[0, 6, 12, 18].map((h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
        return (
          <text key={h} x={100 + Math.cos(a) * 30} y={100 + Math.sin(a) * 30 + 3} className="clock__tick">
            {h === 0 ? '12a' : h === 6 ? '6a' : h === 12 ? '12p' : '6p'}
          </text>
        );
      })}
    </svg>
  );
}

export function Clock({ data }: { data: Wrapped }) {
  const wd = data.topWeekday;
  const peak = data.peakHour;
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
        <p className="kicker rise" style={d(100)}>Your rhythm</p>
        <h2 className="headline rise" style={d(250)}>
          <span className="hl">{WEEKDAYS[wd!]}s</span> were your thing.
        </h2>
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
      <p className="kicker rise" style={d(100)}>Prime time</p>
      <h2 className="headline rise" style={d(250)}>
        You shipped the most at <span className="hl">{hour(peak)}</span>.
      </h2>
      <RadialClock hours={data.hours} peak={peak} />
      <p className="sub rise" style={d(1600)}>
        {vibe} {wd !== null && `${WEEKDAYS[wd]}s were your busiest day.`}
      </p>
      <Sparkle className="deco deco--spin" style={{ top: '30%', left: '6%', width: '7cqw', color: 'var(--accent)' }} />
    </div>
  );
}
