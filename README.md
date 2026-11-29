# MLBB Draft Helper

Phone web app for Mobile Legends: Bang Bang. During the draft, tap the enemy heroes (and allies). It suggests:

- **Hero picks** for your lane, with reasons (counters, team needs, your hero pool)
- **Item build**, with counter items swapped in for the enemy team (anti-heal, Athena's Shield, penetration…)
- **Battle spell**
- **Game plan** (end early, protect backline, spread vs CC…)

It also has a **match log** with your win rate per hero and the enemies you lose to most.
Data stays on your phone (browser storage). Use *Export backup* to keep a copy.

## Use it
Open `index.html` in a browser, or turn on GitHub Pages (Settings → Pages → branch `main`, folder `/`) and open the link on your phone. Add it to your home screen.

## Data sources
| Source | Used for | License |
|---|---|---|
| [p3hndrx/MLBB-API](https://github.com/p3hndrx/MLBB-API) | Hero list, lanes, roles, in-game counter lists (saved in `js/hero-snapshot.js`, works offline) | MIT, © 2022 p3hndrx |
| [Rone Arena API](https://arena.rone.dev) ([ridwaanhall/rone-arena-api](https://github.com/ridwaanhall/rone-arena-api)) | Live counter win rates by rank, last 7 days (needs internet; cached 24 h) | BSD-3-Clause |

> Powered by Rone Arena API. API maintained by ridwaanhall / RoneAI.
> Game data © Moonton (Mobile Legends: Bang Bang). Unofficial fan project, not affiliated with or endorsed by Moonton.

The live API is sometimes rate-limited. The app then uses the saved data and says so at the top of the results.

## Update after a patch
Run `python3 tools/update_data.py` to refresh the hero list and counters from p3hndrx/MLBB-API.


Everything the advisor knows lives in `js/heroes.js`:
- `HERO_DATA` — one line per hero: name | lanes | role | damage type | tags
- `HARD_COUNTERS` — known specific counters
- `CORE_BUILDS` — default builds per role

The rules for picks, items, spells and tactics are in `js/advisor.js`.
