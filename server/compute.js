// Turns raw GitHub responses into the stats each Wrapped slide needs.

const STOPWORDS = new Set(
  `the and for with from into this that are was were have has had not but you your our its it's add added adds
  update updated updates use used using make made more some all any can will just also than then when what
  merge merged pull request branch main master origin head remote via of to in on at by an as is be or it
  readme md file files code new initial commit commits minor small wip changes change`.split(/\s+/),
);

const argmax = (arr) => arr.reduce((best, v, i) => (v > arr[best] ? i : best), 0);
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const round = (n, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

function streakOf(days) {
  let best = { length: 0, start: null, end: null };
  let run = 0;
  let start = null;
  for (const d of days) {
    if (d.count > 0) {
      if (run === 0) start = d.date;
      run += 1;
      if (run > best.length) best = { length: run, start, end: d.date };
    } else {
      run = 0;
    }
  }
  return best;
}

function languagesOf(repoContribs, ownedRepos) {
  const weights = new Map();
  const add = (name, color, w) => {
    const prev = weights.get(name) || { name, color: color || '#8b8b8b', weight: 0 };
    prev.weight += w;
    weights.set(name, prev);
  };

  for (const rc of repoContribs) {
    const commits = rc.contributions.totalCount;
    const edges = rc.repository.languages?.edges || [];
    const size = sum(edges.map((e) => e.size));
    if (!size) continue;
    for (const e of edges) add(e.node.name, e.node.color, commits * (e.size / size));
  }

  // No commits this year with language data: fall back to what their repos are written in.
  if (weights.size === 0) {
    for (const r of ownedRepos) if (r.primaryLanguage) add(r.primaryLanguage.name, r.primaryLanguage.color, 1);
  }

  const total = sum([...weights.values()].map((l) => l.weight)) || 1;
  return [...weights.values()]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 5)
    .map((l) => ({ name: l.name, color: l.color, percent: round((l.weight / total) * 100, 1) }))
    .filter((l) => l.percent >= 0.5);
}

function wordsOf(commits) {
  const counts = new Map();
  for (const c of commits) {
    const firstLine = (c.commit?.message || '').split('\n')[0].toLowerCase();
    for (const raw of firstLine.split(/[^a-z']+/)) {
      const w = raw.replace(/^'+|'+$/g, '');
      if (w.length < 3 || STOPWORDS.has(w)) continue;
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .filter(([, n]) => n > 1)
    .map(([word, count]) => ({ word, count }));
}

function hoursOf(commits) {
  const hours = Array(24).fill(0);
  for (const c of commits) {
    const m = /T(\d{2}):/.exec(c.commit?.author?.date || '');
    if (m) hours[Number(m[1])] += 1;
  }
  return hours;
}

function statusOf(repos, totalCommits) {
  const shares = repos.map((r) => r.commits / (totalCommits || 1));
  if (totalCommits < 10) {
    return { key: 'on-a-break', title: 'On a Break', line: 'A quiet year. Saving the big moves for later.' };
  }
  if (repos.length === 1 || shares[0] >= 0.6) {
    return { key: 'committed', title: 'Committed', line: `${repos[0].name} had your heart all year.` };
  }
  if (shares[1] >= 0.25 && shares[0] + shares[1] >= 0.65) {
    return {
      key: 'love-triangle',
      title: 'Love Triangle',
      line: `${repos[0].name} and ${repos[1].name} split your attention.`,
    };
  }
  if (repos.length >= 8 && shares[0] < 0.3) {
    return { key: 'situationship', title: 'Situationship', line: 'Lots of repos. No labels.' };
  }
  return { key: 'talking-stage', title: 'Talking Stage', line: 'A few favorites. Nothing official yet.' };
}

function personalityOf(s) {
  const traits = [];
  const night = s.peakHour !== null && (s.peakHour >= 22 || s.peakHour <= 3);
  const early = s.peakHour !== null && s.peakHour >= 5 && s.peakHour <= 9;

  if (s.streak >= 30) traits.push({ key: 'streak', title: 'The Streak Machine', line: `${s.streak} days in a row. You do not miss.` });
  if (s.reviews >= 20 && s.reviews >= s.commits * 0.5) traits.push({ key: 'reviewer', title: 'The Reviewer', line: 'Everyone waits on your approval. Literally.' });
  if (s.prs >= 40) traits.push({ key: 'shipper', title: 'The Shipper', line: 'Branch. PR. Merge. Repeat.' });
  if (night) traits.push({ key: 'night-owl', title: 'The Night Owl', line: 'Your best code shows up after dark.' });
  if (early) traits.push({ key: 'early-bird', title: 'The Early Bird', line: 'Commits before coffee. Respect.' });
  if (s.weekendShare >= 0.35) traits.push({ key: 'weekend', title: 'The Weekend Warrior', line: 'Saturdays are for shipping.' });
  if (s.languageCount >= 4) traits.push({ key: 'polyglot', title: 'The Polyglot', line: 'Why pick one language when you can pick five.' });
  if (s.activeRatio >= 0.6) traits.push({ key: 'daily', title: 'The Daily Driver', line: 'Showing up is your superpower.' });
  traits.push({ key: 'builder', title: 'The Builder', line: 'Heads down, building your own thing.' });

  const [main, ...rest] = traits;
  return { ...main, traits: rest.filter((t) => t.key !== 'builder').slice(0, 3).map((t) => t.title.replace(/^The /, '')) };
}

export function computeWrapped({ user, recent, first, year, from, to }) {
  const cc = user.contributionsCollection;
  const fromDay = from.toISOString().slice(0, 10);
  const toDay = to.toISOString().slice(0, 10);

  const days = cc.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .filter((d) => d.date >= fromDay && d.date <= toDay)
    .map((d) => ({ date: d.date, count: d.contributionCount, weekday: d.weekday }));

  const total = cc.contributionCalendar.totalContributions;
  const months = Array(12).fill(0);
  const weekdays = Array(7).fill(0);
  for (const d of days) {
    months[Number(d.date.slice(5, 7)) - 1] += d.count;
    weekdays[d.weekday] += d.count;
  }

  const activeDays = days.filter((d) => d.count > 0).length;
  const bestDay = days.reduce((best, d) => (d.count > best.count ? { date: d.date, count: d.count } : best), {
    date: null,
    count: 0,
  });
  const streak = streakOf(days);
  const hours = hoursOf(recent);
  const hourSample = sum(hours);
  const peakHour = hourSample >= 5 ? argmax(hours) : null;

  // Private repos never leave the server: only public ones are named.
  const publicContribs = cc.commitContributionsByRepository.filter((rc) => !rc.repository.isPrivate);
  const repos = publicContribs
    .map((rc) => ({
      name: rc.repository.name,
      fullName: rc.repository.nameWithOwner,
      owner: rc.repository.owner.login,
      url: rc.repository.url,
      description: rc.repository.description,
      stars: rc.repository.stargazerCount,
      commits: rc.contributions.totalCount,
      language: rc.repository.primaryLanguage,
    }))
    .sort((a, b) => b.commits - a.commits);
  const repoCommits = sum(repos.map((r) => r.commits));

  const ownedRepos = user.topRepos.nodes;
  const languages = languagesOf(publicContribs, ownedRepos);
  const stars = sum(ownedRepos.map((r) => r.stargazerCount));
  const reposCreated = user.newRepos.nodes.filter((r) => !r.isFork && r.createdAt.startsWith(String(year))).length;

  const prevTotal = user.previous.contributionCalendar.totalContributions;
  const firstItem = first[0];

  const totals = {
    contributions: total,
    commits: cc.totalCommitContributions,
    prs: cc.totalPullRequestContributions,
    issues: cc.totalIssueContributions,
    reviews: cc.totalPullRequestReviewContributions,
    privateContributions: cc.restrictedContributionsCount,
    reposContributed: cc.totalRepositoriesWithContributedCommits,
    reposCreated,
    stars,
    followers: user.followers.totalCount,
    publicRepos: user.topRepos.totalCount,
  };

  const weekendShare = total ? (weekdays[0] + weekdays[6]) / total : 0;

  return {
    year,
    generatedAt: new Date().toISOString(),
    partialYear: toDay < `${year}-12-31`,
    user: {
      login: user.login,
      name: user.name,
      avatarUrl: user.avatarUrl,
      url: user.url,
      since: Number(user.createdAt.slice(0, 4)),
    },
    totals,
    activeDays,
    daysInRange: days.length,
    streak,
    bestDay,
    calendar: days.map((d) => d.count),
    calendarStart: days[0]?.date ?? fromDay,
    months,
    topMonth: total ? argmax(months) : null,
    weekdays,
    topWeekday: total ? argmax(weekdays) : null,
    hours,
    hourSample,
    peakHour,
    languages,
    repos: repos.slice(0, 5),
    status: statusOf(repos, repoCommits),
    personality: personalityOf({
      streak: streak.length,
      reviews: totals.reviews,
      commits: totals.commits,
      prs: totals.prs,
      peakHour,
      weekendShare,
      languageCount: languages.filter((l) => l.percent >= 8).length,
      activeRatio: days.length ? activeDays / days.length : 0,
    }),
    words: wordsOf(recent),
    firstCommit: firstItem
      ? {
          message: firstItem.commit.message.split('\n')[0].slice(0, 120),
          repo: firstItem.repository?.full_name ?? null,
          date: firstItem.commit.author.date,
          url: firstItem.html_url,
        }
      : null,
    previous: {
      year: year - 1,
      total: prevTotal,
      change: prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 100) : null,
    },
  };
}
