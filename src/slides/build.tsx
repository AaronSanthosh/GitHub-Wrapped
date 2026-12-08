import type { Wrapped } from '../types';
import type { SlideDef } from '../components/Story';
import { PERSONALITY_THEME, THEMES, type ThemeName } from '../lib/themes';
import { Breakdown, FirstCommit, Intro, TimeMachine, Total } from './Opening';
import { Clock, Months, Streak } from './Rhythm';
import { Languages, Repos, Status, Words } from './Taste';
import { Personality, Receipt, Summary } from './Finale';

export function buildSlides(data: Wrapped): SlideDef[] {
  const slides: SlideDef[] = [];
  const add = (id: string, label: string, theme: ThemeName, duration: number | null, render: SlideDef['render']) =>
    slides.push({ id, label, theme: THEMES[theme], duration, render });

  const t = data.totals;
  const active = t.contributions > 0;

  add('intro', 'Intro', 'night', 6000, () => <Intro data={data} />);
  if (data.firstCommit) add('first', 'First commit', 'cream', 7000, () => <FirstCommit data={data} />);
  add('total', 'Total contributions', 'lime', 7000, () => <Total data={data} />);
  if (active) add('breakdown', 'Breakdown', 'violet', 8000, () => <Breakdown data={data} />);
  if (active || data.previous.total > 0) add('time', 'Time machine', 'teal', 7500, () => <TimeMachine data={data} />);
  if (active && data.topMonth !== null) add('months', 'Top month', 'coral', 8000, () => <Months data={data} />);
  if (active) add('streak', 'Streak', 'forest', 9000, () => <Streak data={data} />);
  if (active && (data.peakHour !== null || data.topWeekday !== null)) add('clock', 'Prime time', 'blue', 8000, () => <Clock data={data} />);
  if (data.languages.length) add('languages', 'Top languages', 'night', 8500, () => <Languages data={data} />);
  if (data.repos.length) add('repos', 'Top repos', 'pink', 11000, (ctx) => <Repos data={data} onDone={ctx.next} />);
  if (data.words.length >= 2) add('words', 'Commit words', 'cream', 7500, () => <Words data={data} />);
  if (data.repos.length) add('status', 'Code status', 'lime', 7500, () => <Status data={data} />);
  add('receipt', 'Receipt', 'violet', 10000, () => <Receipt data={data} />);
  add('personality', 'Personality', PERSONALITY_THEME[data.personality.key] ?? 'coral', 8000, () => (
    <Personality data={data} />
  ));
  add('summary', 'Summary', 'night', null, (ctx) => <Summary data={data} ctx={ctx} />);

  return slides;
}
