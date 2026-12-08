import type { Wrapped } from '../types';
import { CountUp } from '../components/CountUp';
import { Rings, Sparkle, Starburst, Squiggle } from '../components/Shapes';
import { day, firstName, num, plural } from '../lib/format';
import { d, vars } from './util';

export function Intro({ data }: { data: Wrapped }) {
  const ring = 'YOUR YEAR IN CODE  •  YOUR YEAR IN CODE  •  ';
  return (
    <div className="intro">
      <div className="intro__orbit pop" style={d(100)}>
        <svg className="intro__ring" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="ring-path" d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0" />
          </defs>
          <text>
            <textPath href="#ring-path">{ring}</textPath>
          </text>
        </svg>
        <img className="intro__avatar" src={data.user.avatarUrl} alt="" crossOrigin="anonymous" />
      </div>
      <div className="slide__text">
        <p className="kicker rise" style={d(350)}>
          Hey {firstName(data.user.name, data.user.login)}
        </p>
        <h1 className="intro__year" aria-label={String(data.year)}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`intro__echo intro__echo--${i}`} style={d(450 + i * 120)} aria-hidden="true">
              {data.year}
            </span>
          ))}
        </h1>
        <p className="headline rise" style={d(900)}>
          Your year on GitHub, wrapped.
        </p>
      </div>
      <Sparkle className="deco deco--spin" style={{ top: '18%', right: '9%', width: 'calc(9 * var(--u))', color: 'var(--accent)' }} />
      <Sparkle className="deco deco--spin-rev" style={{ bottom: '16%', left: '8%', width: 'calc(6 * var(--u))', color: 'var(--a2)' }} />
    </div>
  );
}

export function FirstCommit({ data }: { data: Wrapped }) {
  const fc = data.firstCommit!;
  const repo = fc.repo?.split('/')[1] ?? 'repo';
  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Your opening track</p>
        <h2 className="headline rise" style={d(250)}>
          It all started on <span className="hl">{day(fc.date)}</span>.
        </h2>
        <p className="sub rise after" style={d(900)}>
          Your first commit of {data.year}, in {fc.repo}.
        </p>
      </div>
      <div className="terminal rise" style={d(550)}>
        <div className="terminal__bar">
          <i />
          <i />
          <i />
          <span>~/{repo}</span>
        </div>
        <pre className="terminal__body">
          <span className="terminal__prompt">$</span> git commit -m{' '}
          <span className="terminal__msg">"{fc.message}"</span>
          <span className="caret" />
        </pre>
      </div>
      <Rings className="deco deco--spin" style={{ bottom: '-14%', right: '-22%', width: 'calc(78 * var(--u))', color: 'var(--accent)' }} />
    </div>
  );
}

export function Total({ data }: { data: Wrapped }) {
  const t = data.totals.contributions;
  return (
    <div className="slide__body slide__body--center">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>This year you made</p>
        <p className="headline headline--xl rise after" style={d(600)}>
          {t === 1 ? 'contribution' : 'contributions'}
        </p>
        <p className="sub rise after" style={d(1100)}>
          You showed up on {plural(data.activeDays, 'day')}.
          {data.bestDay.date && data.bestDay.count > 1 && (
            <>
              {' '}
              Your biggest day was {day(data.bestDay.date)} with {num(data.bestDay.count)}.
            </>
          )}
        </p>
      </div>
      <div className="mega-wrap" style={vars({ '--len': num(t).length })}>
        <Starburst className="mega-wrap__burst" color="var(--accent)" points={16} />
        <div className={`mega pop${num(t).length > 5 ? ' mega--long' : ''}`} style={d(250)}>
          <CountUp to={t} delay={300} />
        </div>
      </div>
    </div>
  );
}

export function Breakdown({ data }: { data: Wrapped }) {
  const t = data.totals;
  const rows = [
    { label: 'Commits', value: t.commits },
    { label: 'Pull requests', value: t.prs },
    { label: 'Code reviews', value: t.reviews },
    { label: 'Issues', value: t.issues },
  ].filter((r, i) => i === 0 || r.value > 0);
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <div className="slide__body">
      <div className="slide__text">
        <h2 className="headline rise" style={d(100)}>
          Here's how it broke down.
        </h2>
        {t.reposContributed > 0 && (
          <p className="sub rise after" style={d(350 + rows.length * 200)}>
            Spread across {plural(t.reposContributed, 'repo')}.
          </p>
        )}
      </div>
      <ul className="stack">
        {rows.map((r, i) => (
          <li key={r.label} className="stack__row rise" style={d(350 + i * 200)}>
            <span className="stack__num">
              <CountUp to={r.value} delay={400 + i * 200} />
            </span>
            <span className="stack__label">{r.label}</span>
            <span className="stack__bar" style={d(450 + i * 200, { '--w': `${Math.max(4, (r.value / max) * 100)}%` })} />
          </li>
        ))}
      </ul>
      <Squiggle className="deco" style={{ bottom: '9%', right: '-6%', width: 'calc(60 * var(--u))', color: 'var(--accent)' }} />
    </div>
  );
}

export function TimeMachine({ data }: { data: Wrapped }) {
  const { previous: p, totals, year, partialYear } = data;
  const now = totals.contributions;
  const max = Math.max(now, p.total, 1);

  let headline: string;
  if (p.total === 0) headline = `Zero in ${p.year}. Look at you now.`;
  else if (p.change !== null && p.change >= 0) headline = `${num(p.change)}% more than ${p.year}.`;
  else headline = `${Math.abs(p.change ?? 0)}% less than ${p.year}. Quality over quantity.`;

  const sub =
    p.change !== null && p.change >= 50
      ? 'You leveled up.'
      : p.change !== null && p.change < 0 && partialYear
        ? 'And the year is not over yet.'
        : 'Same you. New numbers.';

  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Time machine</p>
        <h2 className="headline rise" style={d(250)}>
          {headline}
        </h2>
        <p className="sub rise after" style={d(1400)}>
          {sub}
        </p>
      </div>
      <div className="versus">
        {[
          { label: String(p.year), value: p.total, past: true },
          { label: String(year), value: now, past: false },
        ].map((c, i) => (
          <div key={c.label} className={`versus__col${c.past ? ' is-past' : ''}`}>
            <span className="versus__track">
              <span className="versus__bar" style={d(600 + i * 250, { '--h': `${Math.max(3, (c.value / max) * 100)}%` })}>
                <span className="versus__num rise" style={d(900 + i * 250)}>
                  <CountUp to={c.value} delay={900 + i * 250} />
                </span>
              </span>
            </span>
            <span className="versus__label">{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
