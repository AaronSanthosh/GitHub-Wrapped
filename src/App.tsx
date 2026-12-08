import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Wrapped } from './types';
import { fetchWrapped } from './lib/api';
import { buildSlides } from './slides/build';
import { Landing } from './components/Landing';
import { Loader } from './components/Loader';
import { Story } from './components/Story';

type View =
  | { kind: 'landing'; user?: string; error?: string }
  | { kind: 'loading'; user: string }
  | { kind: 'story'; data: Wrapped };

const MIN_LOADING_MS = 1800;

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const year = Number(p.get('year')) || new Date().getFullYear();
  return { user: p.get('user')?.trim() || '', year };
}

function preload(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}

export default function App() {
  const initial = readUrl();
  const [year, setYear] = useState(initial.year);
  const [view, setView] = useState<View>(
    initial.user ? { kind: 'loading', user: initial.user } : { kind: 'landing' },
  );

  const load = useCallback(async (user: string, y: number) => {
    setView({ kind: 'loading', user });
    const started = Date.now();
    try {
      const data = await fetchWrapped(user, y);
      await preload(data.user.avatarUrl);
      const wait = MIN_LOADING_MS - (Date.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      setView({ kind: 'story', data });
      document.title = `@${data.user.login} | GitHub Wrapped ${data.year}`;
    } catch (e) {
      setView({ kind: 'landing', user, error: (e as Error).message });
    }
  }, []);

  useEffect(() => {
    if (initial.user) load(initial.user, initial.year);
    const onPop = () => {
      const next = readUrl();
      setYear(next.year);
      if (next.user) load(next.user, next.year);
      else setView({ kind: 'landing' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = (user: string, y: number) => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('user', user);
    if (y !== new Date().getFullYear()) url.searchParams.set('year', String(y));
    window.history.pushState(null, '', url);
    setYear(y);
    load(user, y);
  };

  const exit = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname);
    document.title = 'GitHub Wrapped';
    setView({ kind: 'landing' });
  }, []);

  const slides = useMemo(() => (view.kind === 'story' ? buildSlides(view.data) : []), [view]);

  if (view.kind === 'loading') return <Loader user={view.user} />;
  if (view.kind === 'story') return <Story slides={slides} onExit={exit} />;
  return (
    <Landing
      key={view.error ?? 'landing'}
      initialUser={view.user}
      initialYear={year}
      error={view.error}
      onSubmit={start}
    />
  );
}
