# Kwarta

**Your money, in good order.** Kwarta is a personal budgeting app in the style of a private ledger:
accounts, transactions, budgets, recurring payments and reports, with a dark "Ink" theme by default
and a light "Paper" theme.

> Status: the frontend is complete and runs on mock data. The Node + Express + MongoDB backend is
> next. See [BACKEND_ROADMAP.md](BACKEND_ROADMAP.md).

## Features

- **Overview:** balance, this month's ledger, budget pulse, spending by category, recent entries
- **Accounts:** checking, savings, credit and investment balances
- **Transactions:** search, filter by type and category, add new entries
- **Budgets:** monthly limits with progress gauges
- **Statistics:** income vs spending and trends by week, month, quarter or year
- **Recurring payments**, **categories** and **settings** (theme, currency, notifications)

## Tech stack

| Layer    | Tools                                                                  |
| -------- | ---------------------------------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix), Recharts   |
| Backend  | Node.js, Express, MongoDB Atlas (Mongoose), planned                     |
| Testing  | Vitest, Testing Library                                                 |

## Getting started

Requirements: Node.js 20 or later and npm.

```sh
git clone https://github.com/tsukijimarketman/kwarta.git
cd kwarta
npm install
npm run dev
```

The app runs at <http://localhost:2003>. Sign in with the demo account defined in
`src/data/mockData.ts`.

## Scripts

| Command           | What it does                     |
| ----------------- | -------------------------------- |
| `npm run dev`     | Start the dev server (port 2003) |
| `npm run build`   | Production build into `dist/`    |
| `npm run preview` | Serve the production build       |
| `npm run lint`    | Run ESLint                       |
| `npm test`        | Run the tests once               |

## Project structure

```
src/
  routes.tsx     The list of pages (drives routes and navigation)
  pages/         One file per page
  components/    common/ (shared UI), layout/, feature folders, ui/ (shadcn)
  services/      Business operations and API calls
  types/         Shared types (match the API JSON)
  utils/         Formatting and ledger helpers
```

## Documentation

- [CODING_STANDARDS.md](CODING_STANDARDS.md): how the code is organized and written
- [BACKEND_ROADMAP.md](BACKEND_ROADMAP.md): backend milestones, data model and free deployment plan
