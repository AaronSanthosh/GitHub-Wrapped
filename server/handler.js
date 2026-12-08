import { getWrapped, WrappedError } from './github.js';

const USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const CACHE_TTL = 30 * 60 * 1000;
const CACHE_MAX = 300;
const cache = new Map();

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

export async function handleWrapped(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');
  const user = (url.searchParams.get('user') || '').trim();
  // The latest year anywhere on Earth (UTC+14), so nobody is turned away right after their own New Year.
  const currentYear = new Date(Date.now() + 14 * 3600 * 1000).getUTCFullYear();
  const year = Number(url.searchParams.get('year') || currentYear);

  if (!USERNAME.test(user)) {
    return send(res, 400, { error: 'bad_user', message: "That doesn't look like a GitHub username." });
  }
  if (!Number.isInteger(year) || year < 2009 || year > currentYear) {
    return send(res, 400, { error: 'bad_year', message: 'Pick a year between 2009 and now.' });
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return send(res, 500, { error: 'no_token', message: 'The server is missing a GITHUB_TOKEN.' });
  }

  const key = `${user.toLowerCase()}:${year}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL) {
    return send(res, 200, hit.data, { 'Cache-Control': 'public, s-maxage=1800' });
  }

  try {
    const data = await getWrapped(user, year, token);
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
    cache.set(key, { at: Date.now(), data });
    return send(res, 200, data, { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400' });
  } catch (err) {
    if (err instanceof WrappedError) {
      return send(res, err.status, { error: err.code, message: err.message });
    }
    console.error('[wrapped]', err);
    return send(res, 502, { error: 'upstream', message: 'GitHub did not answer. Try again in a bit.' });
  }
}
