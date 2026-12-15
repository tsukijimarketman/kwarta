# Kwarta: Backend Roadmap

The backend plan, in the order to build it. Each milestone finishes with something that works
end-to-end and a frontend service switched from mock data to the real API. Follow
[CODING_STANDARDS.md](CODING_STANDARDS.md) on both sides.

---

## 0. The decision: MERN with MongoDB Atlas

| Option                       | Good at                                                                  | Weak at, for this project                                                                 |
| ---------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| **Node + Express + MongoDB** | Learning backend fundamentals *and* NoSQL; JSON from end to end; free Atlas cluster that never expires | You design consistency yourself (balances need a DB transaction)                        |
| Node + Express + PostgreSQL  | Money and ledgers are relational, and SQL enforces the rules             | Not the NoSQL skill you want; free Postgres hosts expire or pause (Render's ends after 30 days) |
| Supabase (Postgres BaaS)     | Fastest to ship: auth, DB and API come generated                         | You'd write very little Node, so it teaches the least; it's not NoSQL                      |

**Recommendation: MERN.** It matches your goal of learning a new skill with a focus on NoSQL. The
app's other needs are covered: MongoDB transactions keep balances correct, and aggregation
pipelines produce the reports. If you want SQL later, the frontend won't notice, because only the
service bodies call the API.

### The free stack

| Need               | Tool                                               | Free-tier notes                                                                    |
| ------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Database           | **MongoDB Atlas** free cluster                     | 512 MB, about 100 ops/sec, no backups. Plenty for a personal app. Idle clusters can be paused |
| API hosting        | **Render** free web service                        | Sleeps after 15 min idle; the first request then takes about 1 min. 750 h/month. Disk is wiped on restart (fine, data lives in Atlas) |
| Frontend hosting   | **Vercel** (Hobby) or Netlify / Cloudflare Pages    | Also proxies `/api` to Render, which keeps cookies first-party (see M8)            |
| Runtime            | **Node 24 LTS** + TypeScript, run with `tsx`       |                                                                                    |
| DB GUI             | **MongoDB Compass**                                | Browse collections and test aggregations visually                                  |
| API testing        | **`.http` files** (VS Code REST Client) or **Bruno** | Requests are saved as files in the repo                                          |
| Tests              | **Vitest + supertest + mongodb-memory-server**     | A real Mongo in memory, with no cluster needed                                     |
| CI                 | **GitHub Actions**                                 | Free for public repos; 2,000 min/month for private ones                            |

Free tiers change, so check each one's limits page when you sign up.

---

## Backend structure (flat, same rules as the frontend)

Keep it in this repo as `server/`, with its own `package.json`:

```
server/
  src/
    server.ts        Start Express, connect to Mongo, listen
    app.ts           Middleware + mount routers (exported for tests)
    config.ts        Reads env vars once; fails fast if one is missing
    models/          One Mongoose model per collection: User.ts, Account.ts, …
    routes/          One Express router per domain: auth.ts, accounts.ts, transactions.ts, …
    middleware/      requireAuth.ts, errorHandler.ts
    utils/           money.ts (cents), audit.ts (writeAuditLog)
  test/              *.test.ts with supertest
  .env.example
```

A route handler **is** the business operation. Read it top to bottom: validate, check, process,
save, audit, respond. There are no controller, service or repository layers on the server. A
`models/` file only defines the schema and indexes.

```ts
// routes/accounts.ts
router.post('/', requireAuth, async (req, res, next) => {
  try {
    // 1. Validate
    const { name, type, currency, balance } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Name is required.' });
    // 2. Check
    const exists = await Account.exists({ userId: req.userId, name: name.trim() });
    if (exists) return res.status(409).json({ message: 'You already have an account with that name.' });
    // 3–4. Process + save
    const account = await Account.create({ userId: req.userId, name: name.trim(), type, currency, balanceCents: toCents(balance) });
    // 5. Audit
    await writeAuditLog(req.userId, 'account.create', account.id);
    // 6. Respond
    res.status(201).json(account);
  } catch (error) {
    next(error);
  }
});
```

### Rules that matter on day one

1. **Every query filters by `userId`.** `Account.findOne({ _id: id, userId: req.userId })`, never
   `findById(id)` alone. This one rule is most of your authorization.
2. **Money is stored as integer cents** (`balanceCents`, `amountCents`) so floats never drift. Convert
   once in each model's `toJSON` so the API still sends `amount: 12.5`, as `types/index.ts` expects.
3. **Responses match `src/types/index.ts`**: `id` instead of `_id`, no `__v`, ISO date strings. Use one
   `toJSON` transform per schema.
4. **Errors are `{ message }`** with the correct status (400 / 401 / 404 / 409 / 500). `apiRequest`
   already shows `message`.
5. **Secrets only in `.env`** (git-ignored); commit `.env.example` with blank values.

---

## Data model (thinking in documents)

In MongoDB you design for **how the app reads**, not for normal forms. The app always loads one
user's data, so every collection carries `userId` and is indexed on it.

| Collection      | Key fields                                                                                  | Index                         | Why this shape |
| --------------- | ------------------------------------------------------------------------------------------- | ----------------------------- | -------------- |
| `users`         | username, email, passwordHash, **preferences { currency, dateFormat, notifications }**      | unique username, unique email | Preferences are *embedded*: always read with the user, never queried alone |
| `accounts`      | userId, name, type, currency, balanceCents, status, color                                   | { userId, name } unique       | Referenced, because transactions point at it |
| `categories`    | userId, name, type, icon, color, isActive                                                   | { userId, type }              | Defaults are seeded per user at register |
| `transactions`  | userId, accountId, categoryId, type, amountCents, currency, description, notes, date        | { userId, date: -1 }          | The big collection; stores ids only, and the frontend joins by id from its account/category lists |
| `budgets`       | userId, categoryId, limitCents, period                                                      | { userId, categoryId } unique | **`spent` is not stored**: it's computed by aggregation, so it can never be wrong |
| `recurring`     | userId, accountId, categoryId, type, amountCents, frequency, nextDate, isActive             | { userId, nextDate }          | |
| `auditlogs`     | userId, action, entityId, before?, after?, createdAt                                        | { userId, createdAt: -1 }     | Append-only history of every change |

---

## Milestones

Each milestone ends with a **Done when** check. Don't start the next one until it passes.

### M1: Skeleton and database connection
- Create the Atlas free cluster, a database user, and a `kwarta_dev` database. Network access: your IP for now.
- `server/`: `npm init`, then install express, mongoose, cookie-parser, helmet, and the dev tools tsx, typescript and @types/*.
- `config.ts`, `app.ts` (helmet, json, cookie-parser, routers, errorHandler), and `server.ts`.
- `GET /api/health` → `{ status: 'ok', db: 'connected' }`.
- Frontend: add a Vite proxy (`server.proxy: { '/api': 'http://localhost:5000' }`) and set the
  `apiRequest` base URL default to `''`. Same-origin calls then need no CORS setup in dev.
- **Done when:** `npm run dev` in `server/` connects to Atlas, and the health route answers through `localhost:2003/api/health`.

### M2: Authentication
- `User` model; hash passwords with **bcryptjs** (no native build, works on Windows).
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Login sets a **JWT in an httpOnly, SameSite=Lax cookie** (`secure` in production), valid for 7 days.
  `requireAuth` reads it and sets `req.userId`.
- Rate-limit login and register with **express-rate-limit**.
- Register seeds the default categories for the new user.
- Frontend: swap `authService`; `AuthContext` calls `/api/auth/me` on load instead of reading
  localStorage; add a Register page (one file in `pages/` plus a route).
- **Done when:** you can register, log in, refresh the page and stay signed in, log out, and get 401
  without the cookie.

### M3: Accounts and categories
- Routes: `GET/POST /api/accounts`, `PATCH /api/accounts/:id`, `GET/POST /api/categories`, `PATCH /api/categories/:id`.
- Archive instead of delete (`status: 'inactive'`, `isActive: false`), so old transactions keep valid references.
- Add the audit log helper here (`utils/audit.ts`) and call it from every write.
- Frontend: swap `getAccounts`, `getCategories`, `setCategoryActive`; wire up the "Add account" and "Add category" buttons.
- **Done when:** accounts and categories survive a server restart, and user A can't read or change user B's.

### M4: Transactions (the core, and your first MongoDB transaction)
- `POST /api/transactions` does the same steps as today's mock `createTransaction`, inside
  **`session.withTransaction()`**: insert the transaction **and** `$inc` the account balance
  together, or neither happens.
- `GET /api/transactions?from&to&type&categoryId&accountId&search&limit&before` returns newest first
  with **cursor pagination** (`before` = the last date seen).
- `PATCH` and `DELETE /api/transactions/:id`: reverse the old balance effect, apply the new one, in one session.
- Frontend: swap `getTransactions` and `createTransaction`; move the filters to query params.
- **Done when:** the balance always equals the starting balance plus the sum of its transactions,
  even when you delete a transaction or a request fails halfway (write a test for it).

### M5: Budgets and reports (learn the aggregation pipeline)
- Budgets CRUD; `GET /api/budgets` computes `spent` with
  `$match` (user, expense, this month) → `$group` by categoryId → merge with the budget limits.
- `GET /api/reports/dashboard` builds `DashboardSummary`: totals, a 6-month trend, the category
  breakdown and trend percentages, all with `$group` / `$dateTrunc`.
- `GET /api/reports/statistics?period=` builds `StatisticsReport`.
- Prototype each pipeline in **Compass** (Aggregations tab) before you write it in code.
- Frontend: swap `getBudgets`, `getDashboardSummary`, `getStatistics`; wire up "New budget".
- **Done when:** the dashboard, budgets and statistics pages show only real data.

### M6: Recurring transactions
- CRUD for `recurring`.
- **Posting due items without a cron job:** the free Render server sleeps, so an in-process
  scheduler would miss runs. Instead, `POST /api/recurring/run-due` posts everything with
  `nextDate <= now`, one session per item, and advances `nextDate`. The frontend calls it once
  after login or dashboard load, so it catches up whenever you open the app.
  (Optional: a free **GitHub Actions** scheduled workflow can call it daily.)
- Frontend: swap `getRecurringTransactions`; wire up "Add recurring".
- **Done when:** a recurring item that was due yesterday posts exactly once, even if the endpoint is called twice.

### M7: Hardening and tests
- Tests with Vitest, supertest and `MongoMemoryReplSet` (a replica set, so transactions work in tests).
  Cover auth, ownership (user B gets 404 on user A's data), balance math, and recurring idempotency.
- Check every route: input validated, `userId` in every query, no stack traces in responses.
- Settings: `PATCH /api/users/me` for preferences and profile; wire up the Settings page.
- GitHub Actions CI: lint, typecheck, test and build for both `server/` and the frontend.
- **Done when:** CI is green and every frontend service calls `apiRequest`. Delete `data/mockData.ts`.

### M8: Deploy (free)
1. **Atlas:** create a `kwarta_prod` database user. Render's free IPs change, so network access has
   to be `0.0.0.0/0`. Use a long random password for that user.
2. **Render:** create a Web Service from the repo with root directory `server`, build command
   `npm ci && npm run build`, start command `node dist/server.js`. Set the env vars `MONGODB_URI`,
   `JWT_SECRET`, `NODE_ENV=production`.
3. **Vercel:** import the repo (Vite preset) and add `vercel.json`:
   ```json
   { "rewrites": [
       { "source": "/api/:path*", "destination": "https://<your-api>.onrender.com/api/:path*" },
       { "source": "/(.*)", "destination": "/index.html" }
   ] }
   ```
   The browser only ever talks to your Vercel domain, so the auth cookie is first-party. That avoids
   CORS and third-party-cookie blocking, and no `VITE_API_BASE_URL` is needed. The second rule makes
   page refreshes work for React Router.
4. Expect a cold start of about 1 min on the first visit after 15 idle minutes. The app's
   `LoadingState` covers it.
- **Done when:** you can register on the live URL, add a transaction, and still see it after the
  Render service has slept.

---

## Environment variables

```
# server/.env.example
PORT=5000
MONGODB_URI=            # Atlas connection string (database: kwarta_dev)
JWT_SECRET=             # long random string: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
NODE_ENV=development
```

## Endpoint ↔ frontend service map

| Frontend function (`src/services`) | Endpoint                                   | Milestone |
| ---------------------------------- | ------------------------------------------ | --------- |
| `login` / `logout` / *(new)* `register`, `getCurrentUser` | `POST /api/auth/login`, `/logout`, `/register`, `GET /api/auth/me` | M2 |
| `getAccounts`                      | `GET /api/accounts`                        | M3        |
| `getCategories`                    | `GET /api/categories`                      | M3        |
| `setCategoryActive`                | `PATCH /api/categories/:id`                | M3        |
| `getTransactions`                  | `GET /api/transactions`                    | M4        |
| `createTransaction`                | `POST /api/transactions`                   | M4        |
| `getBudgets`                       | `GET /api/budgets`                         | M5        |
| `getDashboardSummary`              | `GET /api/reports/dashboard`               | M5        |
| `getStatistics`                    | `GET /api/reports/statistics?period=`      | M5        |
| `getRecurringTransactions`         | `GET /api/recurring`                       | M6        |

## What you'll have learned by the end

- **Express:** routing, middleware, error handling, cookies, rate limiting.
- **Auth:** password hashing, JWT, httpOnly cookies, protecting routes.
- **MongoDB:** document modeling (embed vs reference), indexes, multi-document transactions,
  aggregation pipelines, cursor pagination.
- **Testing:** testing an API against an in-memory database.
- **Deployment:** environment config, a reverse-proxy rewrite, CI, and the limits of free hosting.
