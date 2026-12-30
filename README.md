# MoneyReload – Investment & Loan Calculators

- **Production app**: `https://moneyreload.pradeepjadhav.com`
- **Production API**: `https://api.moneyreload.pradeepjadhav.com` (separate repo: `money-reload-server`)

Next.js (App Router) site containing financial calculators (`/calculators` lists them all), an MDX blog and, for signed-in users, a workspace for loans, income, salary, expenses, budgets, net worth, goals, cards, deposits, provident fund, gold, stocks and mutual funds. A personal, non-commercial project: no ads and no financial advice.

What changed is in [`CHANGELOG.md`](CHANGELOG.md).

## Tech stack

- **Framework**: Next.js 16.2.1 (App Router, Turbopack in dev), React 19, TypeScript (strict)
- **UI**: uireload through `components/Elements`, CSS Modules
  ([how it is wired, and what stays in-house](docs/uireload-migration.md))
- **Charts**: uireload
- **Content**: MDX blog posts in `content/blogs/*.mdx`
- **SEO**: `next-sitemap` (`postbuild`), driven by `PROD_URL`

## Local development

Requirements: Node.js 20.9+ (22+ recommended) and a running API from the `money-reload-server`
repository (default `http://localhost:3600`).

```bash
npm install
cp .env.example .env.local   # optional but recommended; see below
npm run dev                  # http://localhost:3500
```

The API must allow this origin: set `CORS_ORIGINS=http://localhost:3500,...` in the backend's local
`.env` (or use the values from its `.env.example`). Authentication is a Bearer token in browser
`localStorage`, not a cookie, so the browser calls the API directly — there is no server proxy.

Useful checks:

```bash
npx tsc --noEmit
npm test
PROD_URL=http://localhost:3500 npm run build   # postbuild generates robots.txt + sitemaps
```

## Environment variables

Copy `.env.example` to `.env.local` and adjust for your machine.

| Variable              | Local                                           | Production (Vercel)                                     | Purpose |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------- | ------- |
| `NEXT_PUBLIC_API_URL` | optional; defaults to `http://localhost:3600`   | **required**: `https://api.moneyreload.pradeepjadhav.com` | API base URL, read only in `services/apiClient.ts`. Must be `NEXT_PUBLIC_` because the Bearer token lives in browser storage and there is no server session. Inlined at build time — redeploy after changing it. |
| `PROD_URL`            | recommended: `http://localhost:3500`            | **required**: `https://moneyreload.pradeepjadhav.com`   | Canonical URLs, `metadataBase`, Open Graph/Twitter images, footer links and `next-sitemap` during `postbuild`. Also inlined at build time. |
| `NEXT_PUBLIC_REGISTRATION_OPEN` | optional; `true` shows the sign-up form | leave unset: registration is closed | Only shows or hides the form. The API refuses new accounts with its own `REGISTRATION_OPEN`. Inlined at build time. |
| `NODE_ENV`            | set by Next.js (`development`)                  | set by Vercel (`production`)                            | Do not set manually in the UI project. |

`PROD_URL` is **not** sent to the backend. Backend CORS is configured independently in
`money-reload-server` through its own `CORS_ORIGINS` variable.

## Production deployment (Vercel)

1. Import this repository into Vercel as the `money-reload-ui` project; keep the default Next.js
   build settings.
2. In **Project Settings → Environment Variables**, for **Production** set:
   - `NEXT_PUBLIC_API_URL=https://api.moneyreload.pradeepjadhav.com`
   - `PROD_URL=https://moneyreload.pradeepjadhav.com`
3. Deploy. `npm run build` runs `postbuild` (`next-sitemap`), which needs `PROD_URL`; generated
   `robots.txt` and sitemaps then use the production origin.
4. After changing either variable, **redeploy** — `NEXT_PUBLIC_*` and `PROD_URL` values are baked
   into the client bundle and static metadata at build time.

## Authentication

- **Public routes** need no session: every calculator, the blog and the static pages are unchanged.
- **Sign in**: `/login` · **Forgotten password**: `/forgot-password` · **Register**: `/register` (closed: shows a short notice unless
  `NEXT_PUBLIC_REGISTRATION_OPEN=true`; the API refuses new accounts with its own `REGISTRATION_OPEN`)
- **Private routes**, which require a session and redirect to `/login` without one:
  `/profile`, `/loans`, `/income`, `/salary`, `/expenses`, `/budgets`, `/net-worth`, `/goals`, `/cards`, `/investments`, `/portfolio`,
  `/stocks`, `/mutual-funds`, `/provident-fund`, `/gold`, `/subscriptions`, plus
  `/dues`, `/recurringItems`,
  `/merchants`, `/contacts`, `/bankAccounts`, `/transactions`, `/fd`, `/rd`, `/creditCards`, `/debitCards`

A passkey (fingerprint, face or screen lock) signs in by itself. A password needs a code from an authenticator app with it, or one of
eight recovery codes, each good for one use. An account without a passkey or an app sets one up at its next sign-in, a new one while
signing up. Changing the password takes a passkey, or the current password and a code. `/profile` lists the methods, adds and removes
them, and makes new codes. A passkey belongs to the address it was made on: one from `localhost` does not work on the live site.

`/forgot-password` sets a new password with a passkey, or with an authenticator code and a recovery code together.

The rules are those of the API, which takes them from the `authreload` package. Deploy the website and the API together when they change.

Tokens are stored in `localStorage` under `moneyreload.auth` and sent as `Authorization: Bearer`.
They are renewed from `expiresIn` before the access token lapses, one refresh at a time, also across
tabs: a refresh token is meant to be used once. The API forgives a repeat within 60 seconds and treats a
later one as theft, which ends every session. A login lasts 30 days from the last visit.

Because the session lives in the browser, private routes are guarded on the client
(`components/RequireAuth`) rather than in `middleware.ts`.

### Telegram connection

`/profile` includes a Telegram connection panel. It creates a one-time deep link through the
authenticated `authorisedRequest` mechanism, lists active and previously disconnected Telegram
identities, and disconnects only identities owned by the signed-in user. No Telegram credential is
stored in the browser and no MoneyReload token is sent to Telegram.

## Financial records

`/loans`, `/income`, `/expenses`, `/goals`, `/cards` and `/investments` each render a summary, a filterable table and a
create/edit dialog. `/profile` shows the account plus an overview assembled from several
`/summary` endpoints, because the API has no combined dashboard route.

They are built from one generic screen, so a resource is a field/column config rather than a
separate page:

| Piece | Where |
| --- | --- |
| HTTP transport | `services/apiClient.ts` (shared with auth) |
| Transport per resource | `services/finance/records.ts` |
| Field, form and payload rules | `types/RecordFormTypes.ts`, `helpers/recordForm.ts` |
| Screen, table, toolbar, dialog | `components/Records/**` |
| Per-resource config | `components/{Loans,Income,Expenses,Goals,Cards,Investments}/*Config.tsx` |

Three contract rules are worth knowing before changing any of it:

- **Money is integer paise.** `150050` is Rs 1,500.50, and `1500` is Rs 15.00. `helpers/money.ts`
  owns the conversion in both directions and rounds away the floating point error in
  `1234.56 * 100`. **Interest rates are percentages and are never divided.**
- **Amounts are always shown as INR**, whatever the app's currency selector is set to, because the
  API fixes the currency to INR and offers no FX rate to convert with.
- **Request bodies are strict.** A blank optional is omitted rather than sent as `null`, and
  `PATCH` sends only the fields that changed. Goal `progressPercent`, `remainingAmount` and
  `daysRemaining` are server-computed and must never be sent.

An expense cannot be attached to a goal, so goal progress comes from each goal's own `currentAmount`. Likewise there is no repayment ledger, so no
outstanding loan balance or payoff figure is displayed — only what the record stores.

A **paid** credit-card bill is mirrored into `/expenses` by the API as
an expense of what was paid (the minimum due, the full bill or the total outstanding), dated at the bill's `paymentDate`. The bill carries the `expenseId` back-link, so the
payment shows up in whichever month it was actually paid, not the statement month it belongs to.

Loan instalments are no longer added by hand. Selecting a month on `/expenses` that has no stored
expenses seeds one linked expense per active loan with an instalment due that month — mode `NACH`,
marked essential — through the same `POST /expenses` any other expense uses. They are ordinary
stored records and can be edited or deleted like any other row.

## Legal pages

`/privacy-policy`, `/cookie-policy`, `/terms-and-conditions`, `/legal-and-regulatory` and `/copyright` share
`components/Legal/LegalPage.tsx`. When the app starts or stops storing something, sets another cookie or uses
another outside service, update their text and the date in `components/Legal/legalInfo.ts`, which also holds
the contact address.

## Where things live

- **Pages**: `app/**`
- **Reusable UI**: `components/**`
  - **Controls**: `components/Elements/*`, thin layers over uireload
  - **Calculators**: `components/Calculator/*` (page shell, `Workbench`), `components/Calculators/*` (declarative ones); the list is `constants/calculatorCatalog.ts`
  - **Loan calculators & amortization**: `components/Common/LoanCalculator/*`
  - **Home page**: `components/Home/*`
  - **Signed-in frame and screens**: `components/Navigation/*`, `components/Workspace/*`, `components/Records/*`
  - **Blog UI**: `components/Blog/*`
  - **Auth**: `components/{AuthPanel,AuthField,LoginPanel,RegisterPanel,SecondFactor,ForgotPassword,RequireAuth,RequireAnonymous,AuthMenu,ProfileMenu}/*`
  - **Navbar**: `components/{AppBar,ToolsMenu,CurrencySelector}/*` — signed in, the tools collapse behind one item and the account behind one icon
- **API boundary**: `services/apiClient.ts` (transport), used by `services/auth/*` and
  `services/finance/*` — all browser calls go through it
- **Session state**: `contexts/authContext.tsx`

## Remote runtime config

Some calculator content and the income page's options are fetched at runtime via `helpers/config.ts` from a JSON file hosted on GitHub.
