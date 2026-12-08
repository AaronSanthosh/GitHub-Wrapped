import type { Wrapped } from '../types';

// A made up account so anyone can preview the experience without a token.

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF4FB4"/><stop offset="1" stop-color="#5B2BFF"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><circle cx="100" cy="82" r="34" fill="#C6F432"/><rect x="46" y="128" width="108" height="72" rx="54" fill="#C6F432"/></svg>`,
  );

export function demoWrapped(year: number): Wrapped {
  const rand = rng(year * 7919);
  const today = new Date();
  const end = year === today.getUTCFullYear() ? today : new Date(Date.UTC(year, 11, 31));
  const calendar: number[] = [];
  const months = Array(12).fill(0);
  const weekdays = Array(7).fill(0);

  for (let d = new Date(Date.UTC(year, 0, 1)); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const wd = d.getUTCDay();
    const m = d.getUTCMonth();
    const season = m === 9 || m === 10 ? 1.8 : m === 6 ? 0.4 : 1;
    const weekend = wd === 0 || wd === 6 ? 0.45 : 1;
    const active = rand() < 0.72 * weekend;
    const count = active ? Math.round((1 + rand() * 9) * season * weekend) : 0;
    calendar.push(count);
    months[m] += count;
    weekdays[wd] += count;
  }
  // a run worth bragging about
  for (let i = 275; i < 275 + 41 && i < calendar.length; i++) {
    if (calendar[i] === 0) {
      calendar[i] = 2;
      months[new Date(Date.UTC(year, 0, 1 + i)).getUTCMonth()] += 2;
      weekdays[new Date(Date.UTC(year, 0, 1 + i)).getUTCDay()] += 2;
    }
  }

  const total = calendar.reduce((a, b) => a + b, 0);
  let streak = { length: 0, start: null as string | null, end: null as string | null };
  let run = 0;
  let runStart = 0;
  let best = { i: 0, count: 0 };
  const iso = (i: number) => new Date(Date.UTC(year, 0, 1 + i)).toISOString().slice(0, 10);
  calendar.forEach((c, i) => {
    if (c > best.count) best = { i, count: c };
    if (c > 0) {
      if (run === 0) runStart = i;
      run++;
      if (run > streak.length) streak = { length: run, start: iso(runStart), end: iso(i) };
    } else run = 0;
  });

  const hours = [6, 3, 1, 0, 0, 0, 0, 1, 2, 3, 4, 5, 4, 5, 6, 7, 6, 5, 4, 6, 8, 10, 12, 9];
  const commits = Math.round(total * 0.74);

  return {
    year,
    generatedAt: new Date().toISOString(),
    partialYear: end.getUTCMonth() < 11 || end.getUTCDate() < 31,
    user: { login: 'demo', name: 'Demo Dev', avatarUrl: AVATAR, url: 'https://github.com', since: 2019 },
    totals: {
      contributions: total,
      commits,
      prs: Math.round(total * 0.12),
      issues: Math.round(total * 0.05),
      reviews: Math.round(total * 0.09),
      privateContributions: 0,
      reposContributed: 14,
      reposCreated: 6,
      stars: 1284,
      followers: 312,
      publicRepos: 48,
    },
    activeDays: calendar.filter((c) => c > 0).length,
    daysInRange: calendar.length,
    streak,
    bestDay: { date: iso(best.i), count: best.count },
    calendar,
    calendarStart: `${year}-01-01`,
    months,
    topMonth: months.indexOf(Math.max(...months)),
    weekdays,
    topWeekday: weekdays.indexOf(Math.max(...weekdays)),
    hours,
    hourSample: hours.reduce((a, b) => a + b, 0),
    peakHour: 22,
    languages: [
      { name: 'TypeScript', color: '#3178c6', percent: 46.2 },
      { name: 'Rust', color: '#dea584', percent: 21.8 },
      { name: 'Python', color: '#3572A5', percent: 15.1 },
      { name: 'Go', color: '#00ADD8', percent: 10.4 },
      { name: 'CSS', color: '#663399', percent: 6.5 },
    ],
    repos: [
      { name: 'pixel-garden', fullName: 'demo/pixel-garden', owner: 'demo', url: 'https://github.com', description: 'A tiny game engine', stars: 842, commits: Math.round(commits * 0.34), language: { name: 'TypeScript', color: '#3178c6' } },
      { name: 'fastkv', fullName: 'demo/fastkv', owner: 'demo', url: 'https://github.com', description: 'Key value store', stars: 301, commits: Math.round(commits * 0.27), language: { name: 'Rust', color: '#dea584' } },
      { name: 'dotfiles', fullName: 'demo/dotfiles', owner: 'demo', url: 'https://github.com', description: null, stars: 44, commits: Math.round(commits * 0.14), language: { name: 'Shell', color: '#89e051' } },
      { name: 'ml-notes', fullName: 'demo/ml-notes', owner: 'demo', url: 'https://github.com', description: null, stars: 67, commits: Math.round(commits * 0.11), language: { name: 'Python', color: '#3572A5' } },
      { name: 'tinyrouter', fullName: 'demo/tinyrouter', owner: 'demo', url: 'https://github.com', description: null, stars: 30, commits: Math.round(commits * 0.06), language: { name: 'Go', color: '#00ADD8' } },
    ],
    status: { key: 'love-triangle', title: 'Love Triangle', line: 'pixel-garden and fastkv split your attention.' },
    personality: {
      key: 'streak',
      title: 'The Streak Machine',
      line: `${streak.length} days in a row. You do not miss.`,
      traits: ['Night Owl', 'Polyglot', 'Daily Driver'],
    },
    words: [
      { word: 'fix', count: 41 },
      { word: 'refactor', count: 18 },
      { word: 'tests', count: 15 },
      { word: 'docs', count: 9 },
      { word: 'perf', count: 6 },
    ],
    firstCommit: {
      message: 'new year, new readme',
      repo: 'demo/pixel-garden',
      date: `${year}-01-02T00:41:00+00:00`,
      url: 'https://github.com',
    },
    previous: { year: year - 1, total: Math.round(total * 0.68), change: 47 },
  };
}
