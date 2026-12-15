# Kwarta: Coding Standards

> **Primary principle:** you should be able to open a business operation and understand its entire
> execution flow by reading **one function from top to bottom**, without jumping between files.

**Stack:** React 18 + TypeScript + Tailwind (Vite) on the front end. The back end will be **MERN**
(Node + Express + MongoDB/Mongoose). Until the API exists, services return mock data, so connecting
the back end means changing service function bodies **and nothing else**. The build order is in
[BACKEND_ROADMAP.md](BACKEND_ROADMAP.md).

The style is deliberately plain and procedural: validate, check, process, save, return.
Readability beats architectural sophistication every time.

---

## 1. Folder structure

```
src/
  App.tsx          Routing shell: login, signed-in layout, 404
  routes.tsx       THE list of signed-in pages (drives routes + all navigation)
  pages/           One file per route. Loads data from services, owns page state.
  components/
    common/        Kwarta's reusable components (see §6)
    layout/        AppLayout, Sidebar, Header, MobileNav, LogoutModal
    dashboard/     Pieces used only by the Overview page
    transactions/  TransactionList, AddTransactionModal
    accounts/      AccountCard
    ui/            shadcn/ui primitives: generated code, only theme tweaks
  services/        Business operations + API calls, one file per domain
  types/index.ts   All shared types (match the API JSON)
  utils/           Genuinely reusable helpers: cn, formatters, ledger
  contexts/        App-wide state only (AuthContext)
  hooks/           Real React hooks only (use-toast, use-reduced-motion)
  data/mockData.ts Mock data. ONLY services/ may import it.
```

Rules:

- **No new top-level folders** without agreeing on it first. Feature folders are one level deep.
- **Adding a page** = create `pages/MyPage.tsx` + add **one line** to `routes.tsx`. The route, sidebar,
  mobile bar and mobile menu all pick it up.
- **Adding a domain** (e.g. goals) = `services/goalService.ts` + types in `types/index.ts` +
  mock data in `data/mockData.ts`.
- `components/ui` holds only primitives we use. Add one back with `npx shadcn@latest add <name>`
  when needed. Don't keep unused ones around.

## 2. Services: business operations

One file per domain (`transactionService.ts`, `accountService.ts`, …). A business operation is one
exported `async function` named after what the business does: `createTransaction`,
`setCategoryActive`, never `handleData`.

Write it as a straight sequence: **validate → check business conditions → process → save → return**,
wrapped in one `try/catch`. This is the real `createTransaction` in `services/transactionService.ts`:

```ts
// API later: POST /api/transactions
export async function createTransaction(request: CreateTransactionRequest): Promise<Transaction> {
  try {
    // 1. Validate the request
    if (!(request.amount > 0)) throw new Error('Amount must be greater than zero.');
    if (!request.accountId) throw new Error('Choose an account.');
    if (!request.categoryId) throw new Error('Choose a category.');
    if (!request.description.trim()) throw new Error('Add a description.');

    // 2. Check business conditions
    const account = accountStore.find((a) => a.id === request.accountId);
    if (!account) throw new Error('That account no longer exists.');
    if (account.status === 'inactive') throw new Error(`${account.name} is inactive and can't receive transactions.`);
    if (request.type === 'expense' && account.type !== 'credit' && account.balance < request.amount) {
      throw new Error(`Not enough balance in ${account.name}.`);
    }

    // 3. Process: build the record and apply it to the balance
    const transaction: Transaction = { id: crypto.randomUUID(), ...request, description: request.description.trim(), /* … */ };
    account.balance += request.type === 'income' ? request.amount : -request.amount;

    // 4. Save
    transactionStore.push(transaction);

    // 5. Return the result
    return transaction;
  } catch (error) {
    console.error('createTransaction failed', error);
    throw error;
  }
}
```

Guidelines:

- **Keep the whole workflow in the function.** A step used only here stays inline with a comment.
- **Throw `Error`s with messages a user can read.** Pages show `error.message` in a toast as is.
- **Simple reads are one line.** `getAccounts()` doesn't need a validate/check skeleton.
- **Each function says its future endpoint** in a comment (`// API later: GET /api/accounts`).

### Connecting the MERN back end

When an Express endpoint is ready, replace the mock body with the shared helper. Callers don't change:

```ts
// API later: GET /api/accounts
export async function getAccounts(): Promise<Account[]> {
  return apiRequest<Account[]>('/api/accounts');
}
```

`services/api.ts` (`apiRequest`) is the **only** shared layer between services and the network
(fetch + JSON + cookies + error message). Don't wrap it further.

For the Express/Mongoose side to fit this front end:

- **Respond with plain JSON matching `types/index.ts`.** Mongoose returns `_id`, so add a `toJSON`
  transform that sets `id` and removes `_id`/`__v`. Dates are ISO strings.
- **On errors, respond `{ message: '…' }`** with a proper status code. `apiRequest` surfaces it.
- **The API owns the real rules.** Validation in services gives fast feedback, but Express must
  validate again, plus handle auth (cookie session or JWT in an httpOnly cookie) and **audit logging**.
- **Reports** (`reportService`) come from MongoDB aggregation on the server. The UI only displays them.
- Base URL comes from `VITE_API_BASE_URL` (defaults to `http://localhost:5000`).

## 3. Pages: Page → service → API

Pages load their data in one `useEffect`, show `LoadingState`/`ErrorState`, and call services from
`handleXxx` functions. Every page follows the same shape:

```tsx
const Accounts = () => {
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadAccounts() {
      try {
        setAccounts(await getAccounts());
      } catch (error) {
        setErrorMessage((error as Error).message);
      }
    }
    loadAccounts();
  }, []);

  if (errorMessage) return <ErrorState message={errorMessage} />;
  if (!accounts) return <LoadingState />;

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0); // derived values: just compute
  return (/* … */);
};
```

Mutations follow the same idea (see `handleCreateTransaction` in `pages/Transactions.tsx`):

```tsx
async function handleCreateTransaction(request: CreateTransactionRequest) {
  try {
    const saved = await createTransaction(request);
    setTransactions((current) => [saved, ...(current ?? [])]);
    toast({ title: 'Transaction saved', description: saved.description });
    setIsAddModalOpen(false);
  } catch (error) {
    toast({ title: 'Could not save transaction', description: (error as Error).message, variant: 'destructive' });
  }
}
```

- **Pages own the data and pass it down as props.** Components never import services or mock data.
  Forms (like `AddTransactionModal`) collect input and hand a request to an `onSubmit` prop.
- **`AppLayout` is the one exception:** it stays mounted across pages and loads the header ticker data.
- **No data-fetching libraries or custom data hooks** (`useAccounts`, React Query, …). The pattern
  above is the whole data layer.

## 4. When an abstraction is allowed

| Create it when…                                               | Don't create it when…                            |
| ------------------------------------------------------------- | ------------------------------------------------ |
| It's used in **2+ places** with the same meaning              | It's used once ("we might reuse it later")        |
| It hides genuinely tricky code (date math, money rounding)    | It just renames or forwards a call                |
| It's a real React hook (state/effects) used in several places | It's a "hook" wrapping a plain function           |
| It's a UI piece repeated across pages                         | It's a single-use fragment that reads fine inline |

Never generate: multiple service layers, repositories for CRUD, wrapper functions that only call
another function, interfaces with one implementation, several files for one operation, deep folders,
or barrel `index.ts` files (`components/common/index.ts` is the one exception).

## 5. Types

- Everything lives in `types/index.ts`. Split into `types/<domain>.ts` only when it gets hard to read.
- Types **match the API JSON** exactly: camelCase, `id: string`, ISO date strings, string-union enums.
- Name requests/responses after the operation: `CreateTransactionRequest`, `DashboardSummary`.
- No `any`. Use `unknown` and narrow it, or write the type.

## 6. Reusable components (`components/common`)

Use these before writing new UI. Import from `@/components/common`.

| Component       | Use it for                                                                    |
| --------------- | ----------------------------------------------------------------------------- |
| `PageHeader`    | Top of every page: eyebrow (defaults to today's date), serif title, action    |
| `DataCard`      | The standard card: `title`, `eyebrow` or `action` on the right, any content    |
| `StatTile`      | A labelled figure in a summary row                                            |
| `ListRow`       | One row in a list: `leading` icon, `title`, `subtitle`, `trailing` content     |
| `Money`         | **Every amount.** `signed` adds +/− and colors gains green                    |
| `RollingNumber` | Odometer-style hero figures                                                   |
| `CategoryIcon`  | Tinted icon tile for a category or account                                    |
| `BudgetGauge`   | Arc meter for budget usage                                                    |
| `FilterTabs`    | Pill toggle for 2–5 options                                                   |
| `LoadingState` / `ErrorState` / `EmptyState` | Page loading, failed load, nothing-to-show       |
| `FormModal` / `FormField` / `ConfirmModal`   | Dialog forms, labelled fields, "are you sure?"   |
| `KwartaMark` / `ThemeToggle` | Logo, dark/light switch                                          |

Component rules:

- Functional components; props typed with an `interface` above the component.
- **No business logic inside JSX.** Compute values above `return`.
- `useEffect` only for syncing with the outside (loading data, timers). Derived values are computed.
- Every data view handles **loading, empty and error**.
- Keep files under ~250 lines; split a clearly named sub-component into the same folder if needed.

## 7. Naming

| Thing              | Convention                     | Example                               |
| ------------------ | ------------------------------ | ------------------------------------- |
| Components / pages | PascalCase file and export     | `HeroBalance.tsx`, `Budgets.tsx`      |
| Services           | `<domain>Service.ts`           | `budgetService.ts`                    |
| Business functions | verb + noun, business language | `createTransaction`, `setCategoryActive` |
| Event handlers     | `handle` + action              | `handleCreateTransaction`             |
| Booleans           | `is` / `has` / `can`           | `isOverBudget`, `isSaving`            |
| Constants          | UPPER_SNAKE                    | `CURRENCIES`, `API_BASE_URL`          |

Full, descriptive names (`remainingBudget`, not `rb`). Money values say what they are (`totalSpent`).

## 8. Error handling

- Services: one `try/catch`, `console.error('<operation> failed', error)`, re-throw.
- Pages: catch around service calls; show a toast for actions, `ErrorState` for failed page loads.
- Validation: plain `if` checks with clear messages in the service. No validation framework.

## 9. Styling (Kwarta design system)

- Theme tokens only (`bg-card`, `text-muted-foreground`, `text-income`, `border-border`, …).
  **No hard-coded colors**, except category/account colors that come from data.
- Amounts use `Money` (or the `figure` class). Titles use `PageHeader`; small labels use `eyebrow`.
- Check **dark and light** themes. Motion must respect `prefers-reduced-motion`.

## 10. Testing

- `npm test` (Vitest). Test **business rules in services**, next to the service:
  `services/transactionService.test.ts` is the example.
- UI tests only for behavior that matters. No snapshot tests.

## 11. Review checklist

- [ ] Can each business operation be read top to bottom in one function?
- [ ] Is the chain Page → service → API with nothing in between? No mock-data imports outside services?
- [ ] Any helper, hook, interface or file used only once? Inline it.
- [ ] No business logic in JSX; loading, empty and error states handled.
- [ ] Types match the API JSON; no `any`.
- [ ] Theme tokens only; works in dark and light.
- [ ] `npm run build`, `npm run lint` and `npm test` pass.
