import { useState, type FormEvent } from 'react';
import { THEMES, themeVars } from '../lib/themes';
import { Aura, Grain } from './Aura';
import { Sparkle, Starburst } from './Shapes';
import { Mark } from './Story';

const TICKER = ['Commits', 'Top languages', 'Streaks', 'Top repos', 'Prime time', 'Code status', 'Receipts', 'Personality'];
const REPO_URL = 'https://github.com/AaronSanthosh/GitHub-Wrapped';

export function Landing({
  initialUser = '',
  initialYear,
  error,
  onSubmit,
}: {
  initialUser?: string;
  initialYear: number;
  error?: string | null;
  onSubmit: (user: string, year: number) => void;
}) {
  const thisYear = new Date().getFullYear();
  const years = [thisYear, thisYear - 1, thisYear - 2];
  const [user, setUser] = useState(initialUser);
  const [year, setYear] = useState(initialYear);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = user.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').split('/')[0];
    if (clean) onSubmit(clean, year);
  };

  return (
    <main className="landing" style={themeVars(THEMES.night)}>
      <Aura intense />
      <Grain />

      <header className="landing__top">
        <span className="wordmark">
          <Mark /> GitHub Wrapped
        </span>
        <a className="landing__link" href={REPO_URL} target="_blank" rel="noreferrer">
          Source
        </a>
      </header>

      <section className="landing__hero">
        <p className="kicker">Your year in code</p>
        <h1 className="landing__title">
          <span>GitHub</span>
          <span>Wrapped</span>
          <span className="sticker">{year}</span>
        </h1>
        <p className="landing__sub">Drop a username. Get your year, wrapped.</p>

        <form className="unwrap" onSubmit={submit}>
          <label className="field">
            <span aria-hidden="true">@</span>
            <input
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="username"
              aria-label="GitHub username"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
            />
          </label>
          <button className="btn btn--primary btn--lg" type="submit" disabled={!user.trim()}>
            Unwrap
          </button>
        </form>

        <div className="landing__row">
          <div className="years" role="radiogroup" aria-label="Year">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                role="radio"
                aria-checked={y === year}
                className={`year-chip${y === year ? ' is-on' : ''}`}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
          <button type="button" className="link-btn" onClick={() => onSubmit('demo', year)}>
            or try the demo
          </button>
        </div>

        {error && (
          <p className="landing__error" role="alert">
            {error}
          </p>
        )}

        <Starburst className="landing__burst" color="var(--accent)" points={12} />
        <Sparkle className="landing__sparkle" color="var(--a2)" />
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...TICKER, ...TICKER].map((w, i) => (
            <span key={i}>
              {w}
              <Sparkle className="ticker__star" />
            </span>
          ))}
        </div>
      </div>

      <footer className="landing__foot">
        <span>Public data only. No sign in needed.</span>
        <span>Not affiliated with GitHub or Spotify.</span>
      </footer>
    </main>
  );
}
