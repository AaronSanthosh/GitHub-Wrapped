import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { themeVars, type Theme } from '../lib/themes';
import { Aura, Grain } from './Aura';

export interface SlideContext {
  next: () => void;
  restart: () => void;
  exit: () => void;
}

export interface SlideDef {
  id: string;
  label: string;
  theme: Theme;
  /** milliseconds on screen, or null to wait for the user */
  duration: number | null;
  render: (ctx: SlideContext) => ReactNode;
}

const INTERACTIVE = 'button, a, input, select, textarea, [data-interactive]';
/** How long a press has to last before it counts as "hold to pause" instead of a tap. */
const HOLD_MS = 450;

export function Story({ slides, onExit }: { slides: SlideDef[]; onExit: () => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const storyRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; timer: number } | null>(null);

  const slide = slides[index];
  const last = slides.length - 1;
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  // A new slide starts fresh, even if the pointer was resting on the last one's chart.
  useEffect(() => setInteracting(false), [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') onExit();
      else if (e.key.toLowerCase() === 'p') setPaused((p) => !p);
    };
    const onVisibility = () => setHidden(document.hidden);
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [next, prev, onExit]);

  const clearPress = () => {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
    setHeld(false);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return; // right or middle click
    const target = e.target as HTMLElement;
    // Pressing on a chart or card belongs to that chart: hold the slide while the finger is down.
    if (target.closest('[data-interactive]')) return setInteracting(true);
    if (target.closest(INTERACTIVE)) return;
    press.current = { x: e.clientX, y: e.clientY, timer: window.setTimeout(() => setHeld(true), HOLD_MS) };
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    setInteracting(false);
    const p = press.current;
    if (!p) return;
    const wasHeld = held;
    clearPress();
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    // A swipe always navigates, even if it was slow.
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
    // Holding pauses, so letting go only resumes.
    if (wasHeld) return;
    const rect = storyRef.current!.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.3) prev();
    else next();
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = storyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
    el.style.setProperty('--my', ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
  };

  // Playing with a chart or card holds the slide so it does not move on mid-tap.
  const running = !paused && !held && !hidden && !interacting;

  return (
    <div className="stage" style={themeVars(slide.theme)}>
      <div className="stage__glow" aria-hidden="true" />
      <div
        ref={storyRef}
        className={`story${held ? ' is-held' : ''}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerMove={onPointerMove}
        onPointerCancel={() => {
          setInteracting(false);
          clearPress();
        }}
        onPointerLeave={() => {
          setInteracting(false);
          if (press.current) clearPress();
        }}
        onDragStart={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Aura intense={slide.id === 'intro' || slide.id === 'summary'} />
        <Grain />

        <header className="story__top">
          <div className="progress" aria-hidden="true">
            {slides.map((s, i) => (
              <span className="progress__seg" key={s.id}>
                {i === index && s.duration !== null ? (
                  <span
                    key={`run-${index}`}
                    className="progress__fill is-running"
                    style={{ animationDuration: `${s.duration}ms`, animationPlayState: running ? 'running' : 'paused' }}
                    onAnimationEnd={next}
                  />
                ) : (
                  <span className={`progress__fill${i <= index ? ' is-full' : ''}`} />
                )}
              </span>
            ))}
          </div>
          <div className="story__bar">
            <span className="wordmark">
              <Mark /> GitHub Wrapped
            </span>
            <div className="story__controls">
              {slide.duration !== null && (
                <button className="icon-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play' : 'Pause'}>
                  {paused ? <PlayIcon /> : <PauseIcon />}
                </button>
              )}
              <button className="icon-btn" onClick={onExit} aria-label="Close">
                <CloseIcon />
              </button>
            </div>
          </div>
        </header>

        <section
          className="slide"
          key={slide.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
        >
          {slide.render({ next, restart: () => setIndex(0), exit: onExit })}
        </section>

        {index === 0 && <p className="story__hint">Tap to continue</p>}
      </div>
    </div>
  );
}

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="M7 9.5h10M7 12h10M7 14.5h6" stroke="var(--bg, #000)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
    <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 5v14l12-7z" fill="currentColor" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
