export interface Language {
  name: string;
  color: string;
  percent: number;
}

export interface Repo {
  name: string;
  fullName: string;
  owner: string;
  url: string;
  description: string | null;
  stars: number;
  commits: number;
  language: { name: string; color: string } | null;
}

export interface Label {
  key: string;
  title: string;
  line: string;
}

export interface Wrapped {
  year: number;
  generatedAt: string;
  partialYear: boolean;
  user: {
    login: string;
    name: string | null;
    avatarUrl: string;
    url: string;
    since: number;
  };
  totals: {
    contributions: number;
    commits: number;
    prs: number;
    issues: number;
    reviews: number;
    privateContributions: number;
    reposContributed: number;
    reposCreated: number;
    stars: number;
    followers: number;
    publicRepos: number;
  };
  activeDays: number;
  daysInRange: number;
  streak: { length: number; start: string | null; end: string | null };
  bestDay: { date: string | null; count: number };
  calendar: number[];
  calendarStart: string;
  months: number[];
  topMonth: number | null;
  weekdays: number[];
  topWeekday: number | null;
  hours: number[];
  hourSample: number;
  peakHour: number | null;
  languages: Language[];
  repos: Repo[];
  status: Label;
  personality: Label & { traits: string[] };
  words: { word: string; count: number }[];
  firstCommit: { message: string; repo: string | null; date: string; url: string } | null;
  previous: { year: number; total: number; change: number | null };
}
