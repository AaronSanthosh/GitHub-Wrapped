<div align="center">

# GitHub Wrapped

**Your year on GitHub, wrapped.**

Type a username and get a story of your year in code. Big numbers, bold colors, and a card you can share.

<img src="docs/wrapped.gif" alt="GitHub Wrapped demo" width="800" />

</div>

## The story

Each slide plays like a story. Tap the right side to go forward, the left side to go back, hold to pause, or swipe. The charts and cards respond too: tap a month, a day or an hour to see its numbers, and tap the repo cards to flip through them.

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

## How it works

The server pulls a user's public activity from the GitHub API, turns it into stats, and the app plays them back as a story.

## Stack

React, TypeScript and Vite. Plain CSS with container query units so every slide scales with the frame. `html-to-image` for the share card.

## Project layout

```
server/               API route, GitHub queries and stat calculations
src/components/       story player, landing, loader, share card
src/slides/           one component per slide
src/lib/              themes, formatting, demo data
```

## Credits

Inspired by Spotify Wrapped. Not affiliated with GitHub or Spotify.

## License

[MIT](LICENSE)
