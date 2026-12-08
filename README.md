<div align="center">

# GitHub Wrapped

**Your year on GitHub, wrapped.**

Type a username and get a story of your year in code. Big numbers, bold colors, and a card you can share.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAaronSanthosh%2FGitHub-Wrapped&env=GITHUB_TOKEN&envDescription=A%20GitHub%20token%20with%20no%20scopes.%20It%20only%20reads%20public%20data.)

<img src="docs/landing.jpg" alt="Landing page" width="760" />

</div>

## The story

<table>
  <tr>
    <td><img src="docs/intro.png" alt="Intro" width="200" /></td>
    <td><img src="docs/contributions.png" alt="Contributions" width="200" /></td>
    <td><img src="docs/top-repos.png" alt="Top repos as trading cards" width="200" /></td>
  </tr>
  <tr>
    <td><img src="docs/receipt.png" alt="Receipt" width="200" /></td>
    <td><img src="docs/personality.png" alt="Coding personality" width="200" /></td>
    <td><img src="docs/share-card.png" alt="Share card" width="200" /></td>
  </tr>
</table>

Each slide plays like a story. Tap to skip, hold to pause, swipe to go back.

| Slide | What it shows |
| --- | --- |
| Opening track | Your first commit of the year |
| Contributions | Your total, active days and biggest day |
| Breakdown | Commits, pull requests, reviews and issues |
| Time machine | This year against last year |
| Peak season | Your busiest month |
| Longest streak | Your best run, drawn over the whole year |
| Prime time | The hour you ship the most, on a 24 hour clock |
| Top languages | Your top five, weighted by commits |
| Starting lineup | Your top repos as trading cards |
| In your own words | The words you used most in commit messages |
| Code status | Committed, Love Triangle, Situationship and more |
| Receipt | Every stat, printed |
| Personality | Night Owl, Streak Machine, Polyglot and more |
| Share card | A 1080 x 1920 image in five colors |

## Run it locally

You need Node 18 or newer and a GitHub token. A [classic token](https://github.com/settings/tokens) with no scopes is enough.

```bash
git clone https://github.com/AaronSanthosh/GitHub-Wrapped.git
cd GitHub-Wrapped
npm install
cp .env.example .env.local   # then paste your token into .env.local
npm run dev
```

Open http://localhost:5173. To look around without a token, use the username `demo`.

## Deploy

The repo is ready for Vercel. Click the button above, or import the repo and add `GITHUB_TOKEN` as an environment variable. The `api/wrapped.js` function runs on the server, so the token never reaches the browser.

## How it works

```
browser  ->  /api/wrapped?user=name  ->  GitHub GraphQL + commit search  ->  stats JSON
```

- One GraphQL query pulls the contribution calendar, per repo commit counts, languages and last year's total.
- The commit search API adds timestamps and messages for the clock and word slides.
- Everything is computed on the server in `server/compute.js` and cached for 30 minutes.
- Public data only. The server checks its own token on startup and refuses to run if that token can see any private repo, so private activity can never end up in a Wrapped.
- Private repos are never named. Only public repositories show up in the results.

## Stack

React, TypeScript and Vite. Plain CSS with container query units so every slide scales with the frame. `html-to-image` for the share card. No UI framework, no tracking.

## Project layout

```
api/wrapped.js        serverless function for Vercel
server/               GitHub queries and stat calculations
src/components/       story player, landing, loader, share card
src/slides/           one component per slide
src/lib/              themes, formatting, demo data
```

## Credits

Inspired by Spotify Wrapped. Not affiliated with GitHub or Spotify.

## License

[MIT](LICENSE)
