import { computeWrapped } from './compute.js';

const API = 'https://api.github.com';

const QUERY = /* GraphQL */ `
  query Wrapped($login: String!, $from: DateTime!, $to: DateTime!, $prevFrom: DateTime!, $prevTo: DateTime!) {
    user(login: $login) {
      login
      name
      avatarUrl(size: 400)
      url
      createdAt
      followers { totalCount }
      topRepos: repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: STARGAZERS, direction: DESC }) {
        totalCount
        nodes { stargazerCount primaryLanguage { name color } }
      }
      newRepos: repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: CREATED_AT, direction: DESC }) {
        nodes { createdAt isFork }
      }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        totalRepositoriesWithContributedCommits
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount weekday } }
        }
        commitContributionsByRepository(maxRepositories: 25) {
          contributions { totalCount }
          repository {
            name
            nameWithOwner
            url
            description
            isPrivate
            stargazerCount
            owner { login }
            primaryLanguage { name color }
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges { size node { name color } }
            }
          }
        }
      }
      previous: contributionsCollection(from: $prevFrom, to: $prevTo) {
        contributionCalendar { totalContributions }
      }
    }
  }
`;

export class WrappedError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function headers(token) {
  return {
    Authorization: `bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'github-wrapped',
  };
}

async function queryUser(token, variables) {
  const res = await fetch(`${API}/graphql`, {
    method: 'POST',
    headers: { ...headers(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables }),
  });

  if (res.status === 401) throw new WrappedError(500, 'bad_token', 'The server token was rejected by GitHub.');
  if (res.status === 403 || res.status === 429) {
    throw new WrappedError(429, 'rate_limited', 'GitHub is rate limiting us. Try again in a few minutes.');
  }

  const body = await res.json();
  const user = body?.data?.user;
  if (!user) {
    const notFound = !body?.errors || body.errors.some((e) => e.type === 'NOT_FOUND');
    if (notFound) throw new WrappedError(404, 'not_found', 'No GitHub user with that name.');
    throw new Error(body.errors.map((e) => e.message).join('; '));
  }
  return user;
}

// Commit search gives us real timestamps (with the author's own timezone) and messages.
// It only covers public commits, so nothing private ever reaches the response.
async function searchCommits(token, login, year, order, perPage) {
  const q = `author:${login} author-date:${year}-01-01..${year}-12-31`;
  const url = `${API}/search/commits?q=${encodeURIComponent(q)}&sort=author-date&order=${order}&per_page=${perPage}`;
  try {
    const res = await fetch(url, { headers: headers(token) });
    if (!res.ok) return [];
    const body = await res.json();
    return Array.isArray(body.items) ? body.items : [];
  } catch {
    return [];
  }
}

export async function getWrapped(login, year, token) {
  const now = new Date();
  const from = new Date(Date.UTC(year, 0, 1));
  const endOfYear = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
  const to = endOfYear > now ? now : endOfYear;

  const variables = {
    login,
    from: from.toISOString(),
    to: to.toISOString(),
    prevFrom: new Date(Date.UTC(year - 1, 0, 1)).toISOString(),
    prevTo: new Date(Date.UTC(year - 1, 11, 31, 23, 59, 59)).toISOString(),
  };

  const [user, recent, first] = await Promise.all([
    queryUser(token, variables),
    searchCommits(token, login, year, 'desc', 100),
    searchCommits(token, login, year, 'asc', 1),
  ]);

  return computeWrapped({ user, recent, first, year, from, to });
}
