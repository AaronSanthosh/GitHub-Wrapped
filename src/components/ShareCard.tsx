import { forwardRef } from 'react';
import type { Wrapped } from '../types';
import { themeVars, type Theme } from '../lib/themes';
import { num, short } from '../lib/format';
import { Mark } from './Story';
import { Sparkle } from './Shapes';

/** The whole year as one strip of squares, one column per week. */
function MiniGraph({ data }: { data: Wrapped }) {
  const offset = new Date(`${data.calendarStart}T00:00:00Z`).getUTCDay();
  const max = Math.max(...data.calendar, 1);
  return (
    <section className="share__year-graph">
      <h4>Every day of {data.year}</h4>
    <div className="share__graph" aria-hidden="true">
      {data.calendar.map((v, i) => (
        <i
          key={i}
          style={{
            gridColumn: Math.floor((i + offset) / 7) + 1,
            gridRow: ((i + offset) % 7) + 1,
            opacity: v === 0 ? 0.14 : 0.35 + 0.65 * Math.sqrt(v / max),
          }}
        />
      ))}
    </div>
    </section>
  );
}

// Rendered at 360 x 640 and exported at 3x, which lands on a 1080 x 1920 story image.
export const ShareCard = forwardRef<HTMLDivElement, { data: Wrapped; theme: Theme }>(function ShareCard(
  { data, theme },
  ref,
) {
  const host = typeof window !== 'undefined' ? window.location.host : '';
  return (
    <div className="share" ref={ref} style={themeVars(theme)}>
      <div className="share__aura" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <Sparkle className="share__sparkle" color="var(--accent)" />

      <header className="share__head">
        <span className="share__brand">
          <Mark /> GitHub Wrapped
        </span>
        <span className="share__year">{data.year}</span>
      </header>

      <div className="share__hero">
        <img src={data.user.avatarUrl} alt="" crossOrigin="anonymous" />
        <div>
          <p className="share__name">{data.user.name || data.user.login}</p>
          <p className="share__login">@{data.user.login}</p>
        </div>
      </div>

      <div className="share__cols">
        <section>
          <h4>Top languages</h4>
          <ol>
            {data.languages.slice(0, 5).map((l) => (
              <li key={l.name}>{l.name}</li>
            ))}
          </ol>
        </section>
        <section>
          <h4>Top repos</h4>
          <ol>
            {data.repos.slice(0, 5).map((r) => (
              <li key={r.fullName}>{r.name}</li>
            ))}
            {data.repos.length === 0 && <li>Still cooking</li>}
          </ol>
        </section>
      </div>

      <MiniGraph data={data} />

      <div className="share__stats">
        <div>
          <h4>Contributions</h4>
          <p>{short(data.totals.contributions)}</p>
        </div>
        <div>
          <h4>Longest streak</h4>
          <p>
            {num(data.streak.length)}
            <small>{data.streak.length === 1 ? ' day' : ' days'}</small>
          </p>
        </div>
        <div>
          <h4>Personality</h4>
          <p className="is-text">{data.personality.title.replace(/^The /, '')}</p>
        </div>
        <div>
          <h4>Code status</h4>
          <p className="is-text">{data.status.title}</p>
        </div>
      </div>

      <footer className="share__foot">{host}</footer>
    </div>
  );
});
