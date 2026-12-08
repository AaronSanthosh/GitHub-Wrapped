import { useEffect, useState } from 'react';
import type { Wrapped } from '../types';
import { Rings, Starburst, Stripes } from '../components/Shapes';
import { num, short } from '../lib/format';
import { d, vars } from './util';

export function Languages({ data }: { data: Wrapped }) {
  const langs = data.languages;
  const max = Math.max(...langs.map((l) => l.percent), 1);
  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Top languages</p>
        <h2 className="headline rise" style={d(250)}>
          <span className="hl">{langs[0].name}</span> ran the show.
        </h2>
      </div>
      <ol className="ranks">
        {langs.map((l, i) => (
          <li key={l.name} className="ranks__row rise" style={d(500 + i * 170)}>
            <span className="ranks__n">{i + 1}</span>
            <span className="ranks__main">
              <span className="ranks__name">{l.name}</span>
              <span className="ranks__track">
                <span
                  className="ranks__bar"
                  style={d(650 + i * 170, { '--w': `${Math.max(3, (l.percent / max) * 100)}%`, '--c': l.color })}
                />
              </span>
            </span>
            <span className="ranks__pct">{l.percent < 1 ? '<1' : Math.round(l.percent)}%</span>
          </li>
        ))}
      </ol>
      <Stripes className="deco" style={{ bottom: '-4%', left: '-10%', width: 'calc(42 * var(--u))', height: 'calc(24 * var(--u))', color: 'var(--accent)', opacity: 0.85 }} />
    </div>
  );
}

/** Dark or light text, whichever reads better on the given hex color. */
function ink(hex: string) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  if (!m) return '#111';
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#111' : '#fff';
}

function initials(name: string) {
  const parts = name.split(/[-_.\s]+|(?=[A-Z][a-z])/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}

export function Repos({ data, onDone }: { data: Wrapped; onDone: () => void }) {
  const repos = data.repos;
  const [front, setFront] = useState(0);
  const [manual, setManual] = useState(false);

  // Cards shuffle on their own until the user starts dealing them by hand.
  useEffect(() => {
    if (repos.length < 2 || manual) return;
    const id = window.setInterval(() => setFront((f) => (f + 1) % repos.length), 1900);
    return () => clearInterval(id);
  }, [repos.length, manual]);

  // Tap deals the next card. Once every card has been seen by hand, the next tap moves on.
  const [dealt, setDealt] = useState(0);
  const deal = () => {
    if (manual && dealt >= repos.length - 1) return onDone();
    setManual(true);
    setDealt((n) => n + 1);
    setFront((f) => (f + 1) % repos.length);
  };

  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Your top repos</p>
        <h2 className="headline rise" style={d(250)}>
          Your starting lineup.
        </h2>
        {repos.length > 1 && (
          <p className="caption rise after" style={d(900)}>
            Tap the cards to flip through them.
          </p>
        )}
      </div>
      <div
        className="deck rise"
        style={d(500)}
        data-interactive
        role="button"
        tabIndex={0}
        aria-label="Show the next repo card"
        onClick={deal}
        onKeyDown={(e) => {
          if (e.key === 'Enter') deal();
        }}
      >
        {repos.map((r, i) => {
          const pos = (i - front + repos.length) % repos.length;
          const color = r.language?.color ?? '#8b8b8b';
          return (
            <article
              key={r.fullName}
              className="tcard"
              style={vars({ '--pos': pos, '--lang': color, '--ink': ink(color), zIndex: repos.length - pos })}
              aria-hidden={pos !== 0}
            >
              <div className="tcard__foil" />
              <header className="tcard__head">
                <span className="tcard__rank">#{i + 1}</span>
                {r.language && (
                  <span className="tcard__lang">
                    <i style={{ background: color }} />
                    {r.language.name}
                  </span>
                )}
              </header>
              <div className="tcard__art">
                <span>{initials(r.name)}</span>
                <Rings className="tcard__rings" count={5} color="currentColor" />
              </div>
              <h3 className="tcard__name">{r.name}</h3>
              <p className="tcard__owner">{r.owner === data.user.login ? 'your repo' : `by ${r.owner}`}</p>
              <dl className="tcard__stats">
                <div>
                  <dt>Commits</dt>
                  <dd>{num(r.commits)}</dd>
                </div>
                <div>
                  <dt>Stars</dt>
                  <dd>{short(r.stars)}</dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function Words({ data }: { data: Wrapped }) {
  const words = data.words.slice(0, 4);
  return (
    <div className="slide__body">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>In your own words</p>
        <h2 className="headline rise" style={d(250)}>
          Your commit messages had a favorite.
        </h2>
        <p className="caption rise after" style={d(1800)}>
          From your latest public commits.
        </p>
      </div>
      <ul className="words">
        {words.map((w, i) => (
          <li
            key={w.word}
            className={`words__item words__item--${i} pop`}
            style={d(600 + i * 260, { '--len': Math.max(w.word.length, 3) })}
          >
            <span className="words__word">{w.word}</span>
            <span className="words__count">x{num(w.count)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Status({ data }: { data: Wrapped }) {
  const repos = data.repos.slice(0, 4);
  const total = repos.reduce((a, r) => a + r.commits, 0) || 1;
  return (
    <div className="slide__body slide__body--center">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Your code status</p>
        <h2 className="status__title rise after" style={d(800)}>
          {data.status.title}
        </h2>
        <p className="sub rise after" style={d(1100)}>
          {data.status.line}
        </p>
      </div>
      <div className="venn pop" style={d(300)} aria-hidden="true">
        {repos.length === 0 ? (
          <span className="venn__dot" style={vars({ '--s': 1, '--i': 0 })} />
        ) : (
          repos.map((r, i) => (
            <span
              key={r.fullName}
              className="venn__dot"
              style={vars({ '--s': Math.max(0.35, Math.sqrt(r.commits / total)), '--i': i })}
            >
              {i < 2 && r.commits / total > 0.2 && <em>{r.name}</em>}
            </span>
          ))
        )}
      </div>
      <Starburst className="deco deco--spin" style={{ bottom: '-6%', right: '-12%', width: 'calc(34 * var(--u))', color: 'var(--accent)' }} />
    </div>
  );
}
