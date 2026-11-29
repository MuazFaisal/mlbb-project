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

## Update after a patch
Everything the advisor knows lives in `js/heroes.js`:
- `HERO_DATA` — one line per hero: name | lanes | role | damage type | tags
- `HARD_COUNTERS` — known specific counters
- `CORE_BUILDS` — default builds per role

The rules for picks, items, spells and tactics are in `js/advisor.js`.
