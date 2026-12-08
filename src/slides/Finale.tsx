import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Wrapped } from '../types';
import type { SlideContext } from '../components/Story';
import { ShareCard } from '../components/ShareCard';
import { Starburst, Sparkle } from '../components/Shapes';
import { day, num, short } from '../lib/format';
import { THEMES, type ThemeName } from '../lib/themes';
import { d, vars } from './util';

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function Barcode({ seed }: { seed: string }) {
  let h = hash(seed);
  const bars = Array.from({ length: 46 }, () => {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return 1 + (h % 3);
  });
  return (
    <div className="barcode" aria-hidden="true">
      {bars.map((w, i) => (
        <i key={i} style={{ width: `calc(${w * 0.55} * var(--u))`, opacity: i % 2 ? 0 : 1 }} />
      ))}
    </div>
  );
}

export function Receipt({ data }: { data: Wrapped }) {
  const t = data.totals;
  const rows: [string, string][] = [
    ['Contributions', num(t.contributions)],
    ['Commits', num(t.commits)],
    ['Pull requests', num(t.prs)],
    ['Code reviews', num(t.reviews)],
    ['Issues opened', num(t.issues)],
    ['Active days', num(data.activeDays)],
    ['Longest streak', `${num(data.streak.length)} ${data.streak.length === 1 ? 'day' : 'days'}`],
    ['Repos touched', num(t.reposContributed)],
    ['New repos', num(t.reposCreated)],
    ['Stars collected', short(t.stars)],
    ['Followers', short(t.followers)],
  ].filter(([label, v], i) => i === 0 || label === 'Longest streak' || v !== '0') as [string, string][];
  if (data.languages[0]) rows.push(['Top language', data.languages[0].name]);
  if (data.repos[0]) rows.push(['Top repo', data.repos[0].name]);

  return (
    <div className="slide__body slide__body--center">
      <div className="receipt" style={d(150)}>
        <div className="receipt__paper">
          <p className="receipt__title">GitHub Wrapped</p>
          <p className="receipt__center">{data.year} receipt</p>
          <div className="receipt__meta">
            <span>Order #{String(hash(data.user.login + data.year)).slice(0, 6)}</span>
            <span>{day(data.generatedAt, true)}</span>
          </div>
          <p className="receipt__meta">
            <span>Customer</span>
            <span>@{data.user.login}</span>
          </p>
          <hr />
          <ul>
            {rows.map(([label, value], i) => (
              <li key={label} className="receipt__row" style={d(500 + i * 90)}>
                <span>{label}</span>
                <span className="receipt__dots" />
                <span>{value}</span>
              </li>
            ))}
          </ul>
          <hr />
          <p className="receipt__row receipt__total">
            <span>Total</span>
            <span className="receipt__dots" />
            <span>1 big year</span>
          </p>
          <Barcode seed={data.user.login} />
          <p className="receipt__center receipt__thanks">Thank you for shipping</p>
        </div>
      </div>
    </div>
  );
}

function PersonaGlyph({ kind }: { kind: string }) {
  const common = { viewBox: '0 0 48 48', className: 'persona__glyph', 'aria-hidden': true } as const;
  switch (kind) {
    case 'night-owl':
      return (
        <svg {...common}>
          <path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill="currentColor" />
        </svg>
      );
    case 'early-bird':
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="9" fill="currentColor" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line key={i} x1={24 + Math.cos(a) * 14} y1={24 + Math.sin(a) * 14} x2={24 + Math.cos(a) * 20} y2={24 + Math.sin(a) * 20} stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            );
          })}
        </svg>
      );
    case 'streak':
      return (
        <svg {...common}>
          <path d="M27 4 10 27h12l-3 17 19-25H26z" fill="currentColor" />
        </svg>
      );
    case 'reviewer':
      return (
        <svg {...common}>
          <path d="M9 25l10 10L39 13" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'shipper':
      return (
        <svg {...common}>
          <path d="M14 34 34 14M18 14h16v16" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'weekend':
      return (
        <svg {...common}>
          <rect x="7" y="10" width="34" height="30" rx="5" fill="none" stroke="currentColor" strokeWidth="4" />
          <rect x="27" y="24" width="9" height="9" rx="2" fill="currentColor" />
          <path d="M7 19h34" stroke="currentColor" strokeWidth="4" />
        </svg>
      );
    case 'daily':
      return (
        <svg {...common}>
          <path d="M38 24a14 14 0 1 1-4-9.9M38 8v8h-8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'polyglot':
      return (
        <svg {...common}>
          <text x="24" y="33" textAnchor="middle" fontSize="26" fontWeight="800" fill="currentColor" fontFamily="JetBrains Mono Variable, monospace">{'{}'}</text>
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M17 14 7 24l10 10M31 14l10 10-10 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function Personality({ data }: { data: Wrapped }) {
  const p = data.personality;
  const [lead, ...rest] = p.title.split(' ');
  const hasLead = lead === 'The';
  const [taps, setTaps] = useState(0);
  return (
    <div className="slide__body slide__body--center">
      <div className="slide__text">
        <p className="kicker rise" style={d(100)}>Your coding personality</p>
        <h2 className="persona__title rise after" style={d(800)}>
          {hasLead && <small>The</small>}
          {hasLead ? rest.join(' ') : p.title}
        </h2>
        <p className="sub rise after" style={d(1100)}>
          {p.line}
        </p>
        {p.traits.length > 0 && (
          <ul className="chips after">
            {p.traits.map((t, i) => (
              <li key={t} className="chip pop" style={d(1400 + i * 150)}>
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        className="persona__badge pop"
        style={d(350)}
        data-interactive
        aria-label="Spin the badge"
        onClick={() => setTaps((t) => t + 1)}
      >
        <span key={taps} className={`persona__spin${taps ? ' is-spun' : ''}`}>
          <Starburst className="persona__burst" color="var(--fg)" points={18} />
          <PersonaGlyph kind={p.key} />
        </span>
      </button>
      <Sparkle className="deco deco--spin" style={{ top: '4%', right: '6%', width: 'calc(9 * var(--u))', color: 'var(--accent)' }} />
    </div>
  );
}

const SWATCHES: ThemeName[] = ['night', 'lime', 'violet', 'coral', 'pink'];

export function Summary({ data, ctx }: { data: Wrapped; ctx: SlideContext }) {
  const [themeName, setThemeName] = useState<ThemeName>('night');
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;
  const fileName = `github-wrapped-${data.year}-${data.user.login}.png`;

  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / 360, height / 640, 2.5));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  async function renderImage() {
    const { toBlob } = await import('html-to-image');
    const blob = await toBlob(cardRef.current!, { pixelRatio: 3, cacheBust: true });
    if (!blob) throw new Error('render failed');
    return blob;
  }

  async function save() {
    setBusy(true);
    try {
      const blob = await renderImage();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setToast('Saved');
    } catch {
      setToast('Could not make the image');
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const link = shareLink(data);
    setBusy(true);
    try {
      const file = new File([await renderImage()], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `My ${data.year} GitHub Wrapped`, url: link });
      } else {
        await navigator.share({ title: `My ${data.year} GitHub Wrapped`, url: link });
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setToast('Sharing did not work');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    const link = shareLink(data);
    try {
      await navigator.clipboard.writeText(link);
      setToast('Link copied');
    } catch {
      // Some browsers block the clipboard API, so fall back to a hidden text box.
      const box = document.createElement('textarea');
      box.value = link;
      box.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(box);
      box.select();
      const ok = document.execCommand('copy');
      box.remove();
      setToast(ok ? 'Link copied' : 'Could not copy');
    }
  }

  return (
    <div className="summary">
      <div className="summary__fit" ref={fitRef}>
        <div className="summary__scaler pop" style={vars({ '--d': '150ms', '--scale': scale })}>
          <ShareCard ref={cardRef} data={data} theme={THEMES[themeName]} />
        </div>
      </div>

      <div className="summary__side">
      <p className="headline summary__title rise" style={d(300)}>
        That's a wrap on <span className="hl">{data.year}</span>.
      </p>
      <div className="swatches rise" style={d(500)} role="radiogroup" aria-label="Card color">
        {SWATCHES.map((s) => (
          <button
            key={s}
            role="radio"
            aria-checked={s === themeName}
            aria-label={s}
            className={`swatch${s === themeName ? ' is-on' : ''}`}
            style={{ background: THEMES[s].bg, color: THEMES[s].accent }}
            onClick={() => setThemeName(s)}
          />
        ))}
      </div>

      <div className="actions rise" style={d(650)}>
        <button className="btn btn--primary" onClick={canShare ? share : save} disabled={busy}>
          {busy ? 'One sec' : canShare ? 'Share' : 'Save image'}
        </button>
        {canShare && (
          <button className="btn" onClick={save} disabled={busy}>
            Save
          </button>
        )}
        <button className="btn" onClick={copy}>
          Copy link
        </button>
      </div>
      <div className="actions actions--quiet rise" style={d(800)}>
        <button className="link-btn" onClick={ctx.restart}>
          Replay
        </button>
        <button className="link-btn" onClick={ctx.exit}>
          Wrap someone else
        </button>
      </div>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export function shareLink(data: Wrapped) {
  const url = new URL(window.location.origin);
  url.searchParams.set('user', data.user.login);
  if (data.year !== new Date().getFullYear()) url.searchParams.set('year', String(data.year));
  return url.toString();
}
