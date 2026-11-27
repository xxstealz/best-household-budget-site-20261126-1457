# Home Ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xxstealz/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xxstealz/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site that adds up: one family's November 2026 money —
income, spending, budgets per category and savings tips — as a working
site that runs offline from its own files.

## What it does

- **Dashboard** — income, spending, savings rate and "money left after
  bills" at a glance, a donut of spending by category, and a six-month
  income-vs-spending chart.
- **Transactions** — search, filter by category and kind, add / edit /
  delete entries, export to CSV, import from CSV. Everything is saved in
  the browser (localStorage); the dashboard and budgets update at once.
- **Budgets** — a monthly target per category with a progress bar, an
  over-budget warning, and a target you can change in place.
- **Insights** — the money-left-after-bills figure, savings tips computed
  from the household's own spending, and a six-month table with the method
  written out.

## How to run it

Serve `app/` with any static server and open `app/index.html` — no build
step, no network request, no external font or library:

```sh
cd app && python3 -m http.server 8080
```

Dark mode is a toggle in the header; the layout works on a phone too.

## Files

- `app/index.html` — the shell: header, navigation, view container
- `app/style.css` — the design system (light + dark)
- `app/data.js` — the sample household, budgets and pure summary functions
- `app/charts.js` — canvas donut + bar charts, no library
- `app/app.js` — router, views and state
- `main.ts` — the hand-in program (copies `app/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the site in a browser

The figures are a realistic example household (the Alvarez family,
November 2026) — edit anything, it is your copy.
