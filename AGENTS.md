# AI Agent Instructions — money-reload-ui

This file is the operating contract for AI agents working in the frontend repository. It describes
the code as it exists now (Next.js 16, React 19, TypeScript strict). When an older document or a
comment disagrees with the code, follow the code and report the discrepancy.

## Non-negotiables

- **The website is the primary product.** Do not change existing workflows, calculations,
  validation rules, business rules, financial summaries or API contracts merely to support
  Telegram. No new mandatory fields in existing forms.
- **No AI** in this phase: no LLM/AI SDKs, no AI-generated insight or natural-language processing.
- **Do not edit generated output**: never modify `.next/**` or `tsconfig.tsbuildinfo`.
- **No secrets in source or `.env` files.** Use `.env.example` for documentation. Never commit
  tokens.
- **No ads, no comment widget, no advice.** AdSense and Disqus were removed on purpose. The site gives no
  financial, investment or tax advice, free or paid: do not write copy that sounds like it.
- **Never use or add MUI**: no `@mui/*` package (icons and MUI X included), no `@emotion/*`. `uireload` is the
  only component and icon library. When it lacks something: check `node_modules/uireload/dist/docs/llms.txt`
  first, then build it in `components/` with uireload's tokens (`--uir-*`), and report the gap so that it can be
  added to uireload.
- **Registration is closed** (see "Authentication"). Do not reopen it or link to it as if it were open.
- Preserve the existing authentication implementation. All authenticated calls must go through the
  `authorisedRequest` function provided by `contexts/authContext.tsx`.
- Do not rewrite the existing Telegram Profile panel without a concrete, justified bug.
- **Search engines (SEO):** before you add, rename or remove a page, a route or an address, or change a title, a description or a guide, read `docs/seo.md`. In short: all text is in the built HTML, each page has a title and a description of its own, a published address is never changed without a redirect, and text for search engines never gets in the way of a feature in use.

## Documents

- [`docs/uireload-migration.md`](docs/uireload-migration.md): how uireload is wired and which in-house parts stay.
- [`docs/seo.md`](docs/seo.md): how search engines find the pages, and what each new page or address has to bring. Update it when that changes.

## UI components

This project uses the `uireload` component library. Before writing UI, read
`node_modules/uireload/dist/docs/llms.txt`. It lists every component and when to use it, and links to a page
with props, defaults and an example for each. Prefer it over what you remember.

## Commands

```bash
npm install
npm run dev            # next dev --turbopack -p 3500 (http://localhost:3500)
npm run build          # next build, then postbuild -> next-sitemap (sitemap and robots.txt)
npm run start          # next start
npm run check:320      # 320 px phone check of every public page; needs npm run start running
npm test               # jest
npm run test:watch
npx tsc --noEmit       # TypeScript check
npm run lint           # eslint, flat config in eslint.config.mjs
```

Known baseline issues (do **not** silently "fix" unrelated problems):

- `npm run lint` has no errors. It warns about `<img>` and about state set in an effect, which is new in
  this version of the rules; do not add more of either.
- `npm test -- --runInBand` is green. Keep it green rather than reintroducing "renders without crashing" tests.
- `npm run build` compiles, typechecks and writes the sitemap and robots.txt (`postbuild`). The site
  address comes from `constants/site.json`; no environment variable is needed.

## Toolchain and conventions

- Add what a visitor or another repository would notice to `CHANGELOG.md`, under the date it goes live.
- Next **16.2.1** (App Router, `output: "standalone"`, Turbopack dev), React **19.2.4**,
  TypeScript **5.7** with `strict: true`, Jest 29 + jsdom, Testing Library,
  uireload 0.11.0 for every control, icon and chart, dayjs.
- **2 spaces and double quotes** in production code; Prettier defaults apply (`.prettierrc` only
  overrides MDX `printWidth: 1000`). Legacy `app/**/__tests__/*.tsx` files use tabs; do not copy
  that style into new code.
- Use the `@/*` path alias (maps to repo root) for cross-folder imports; use relative paths only
  for a component's own CSS module and sibling files.
- Components are PascalCase folders with `Component.tsx` + `Component.module.css` when styled.
  Route folders contain `page.tsx` plus a PascalCase `PageName.tsx`, its CSS module, and commonly
  `__tests__/PageName.test.tsx` + `PageName.data.tsx`. Component tests are co-located with the
  component (e.g. `components/Profile/TelegramPanel/__tests__/`). Cross-page suites live in
  `app/__tests__/` (`CalculatorPages`, `LoanCalculatorPages`, `StaticPages`, `BlogPages`). `tests/`
  holds shared helpers only: `tests/utils/renderPageWithProviders.tsx` (`AuthProvider` + a
  deterministic `CurrencyContext`, awaits async Server Components, renders client pages as
  elements) and `tests/factories/authFactories.ts`.
- Props types are declared inline as `type Props = {…}` in the component file. A separate
  `*.types.ts` is used only when a type is genuinely shared across components. Prefer `type`
  aliases; existing `interface` declarations (global augmentation, motion props) are exceptions.
- Interactive components and every private page use `"use client"`; most of this app is
  client-side. Do not convert a page to a Server Component without verifying auth and context
  dependencies.
- `react-hooks/exhaustive-deps` is configured as **error**. Do not add new suppressions; a handful
  of existing ones are legacy. `eslint.config.mjs` uses `next/core-web-vitals` + `next/typescript`.
- CSS Modules use variables from `app/globals.css`; `app/uireloadTheme.css` hands them to
  uireload and `app/layers.css` ranks the style layers.
- The Inter font is declared once in `app/fonts.ts` and used by `app/layout.tsx`. Keep it that way.
- Shared CSS Modules are composed, not copied: `components/Common/PageStyles/PageStyles.module.css`
  (`pageContainer`, `pageTitle`, `pageSubtitle`, `contentContainer`, `contentSection`,
  `infoSection`, `summaryStack`) and `components/Common/DialogStyles/DialogStyles.module.css`
  (`actions`). Use `composes: <class> from "<relative path>"`;
  a wrong relative path only fails the production build, so run `npm run build` after adding one.
- Every button is `ActionButton` or `IconButton` from `components/Elements`; do not write a styled `<button>`.
  `components/Buttons/Button/Button.tsx` is `ActionButton` in the three calculator sizes. `LargeButton`,
  `SmallButton` and `TinyButton` are thin size-specific wrappers kept for call-site compatibility.
- Every dialog goes through `components/Common/AppDialog/AppDialog.tsx` for its surface, scrim,
  responsive sizing and close affordance; callers keep their own `DialogTitle`/`DialogContent`/
  `DialogActions` from `components/Elements`. Form-level messages use `DialogBanner` from the same folder. Do not add a
  raw `Dialog` to a feature component. On a phone it fills the screen, with the buttons pinned at the bottom;
  pass `fullScreen={false}` only for a short question. The empty error line under a field is hidden there: use
  `reserveHelperSpace`, or put `data-empty-message` on a message element of your own.
- A form or details dialog starts with `DialogPreview` (icon, name, figure, dates), lays its fields out with
  `DialogForm.module.css` (`stack`, `pair`, `wide`, `hint`) and puts what few people fill in behind `MoreOptions`, which opens by
  itself when something inside is wrong. `QuickPicks` is the row of usual choices. All are in `components/Common/AppDialog`.
  A form dialog should not scroll on a laptop (1366×650) as it opens. When it would, give `AppDialog` `size="md"` and the form `columns`,
  or `lg` and `thirds`, with a `stack` for each group. Both fall back to one column on a phone.
  Record forms get this from `RecordForm`: mark such a field `isExtra` in its config, and build the preview in
  `components/Records/recordPreviews.tsx`. An `isExtra` field is never a required one.
- Controls come from `components/Elements`, thin layers over uireload; do not add a second
  component or icon library. Icons come from
  `uireload/icons/<Name>` and `Tooltip` from `uireload`, without a wrapper. `tone`, `variant` and `size` are uireload's typed strings, never constants of
  our own. A Server Component imports uireload only through a file with `"use client"`.
  [`docs/uireload-migration.md`](docs/uireload-migration.md) says how uireload is wired and which in-house parts stay, and why.

## Testing strategy

- Prefer one table-driven suite over many single-assertion "renders" tests. Page suites assert real
  content and prop/config hand-off; heavy interactive children may be stubbed when their own
  component suite already covers them.
- Pure calculation logic is tested at the helper level with edge cases (zero/negative/NaN inputs,
  max tenures, compounding boundaries, paise rounding, month/year rollovers). `returns.edgeCases`,
  `amortisation.edgeCases`, `installmentPayloads`, `cardBillDates`, `IncomeTax/helpers`,
  `helpers/numbers`, `helpers/price` and `services/incomeTax/calculations` are the current set.
- Cross-route scenarios are tested as chains without mocking the logic: saved calculation payload →
  draft restore → loan projection → linked expense amount
  (`components/Loans/helpers/savedCalculationChain.test.ts`). The authenticated write seams have
  dedicated hook tests (`components/Expenses/useAutoLoanInstallments.test.tsx`)
  and `components/Recurring/RecurringPaymentDialog/RecurringPaymentDialog.test.tsx`) and the overview's monthly figures are asserted in
  `components/Overview/useMoneyHistory.test.tsx`. `contexts/authContext.test.tsx` is the only
  direct test of the real auth state machine (cross-tab sync, expiry replay, single-flight).
- Never silence a failing suite by weakening its assertion. Fix the mock/provider setup, or establish
  from the source which side (test or production) is wrong. `jest.setup.ts` provides a no-op
  `IntersectionObserver` for uireload; do not stub more of the DOM than a suite needs.
- All money assertions stay in integer paise; assert on stable wire codes and roles/testids, not
  copy text, unless the copy itself is the behaviour under test.

## UI design system

- `app/globals.css` owns the design tokens (UI v2). The brand green `--primary` (#06b26b) and
  `--primary-light` are fixed and must keep their values; the rest of the palette (backgrounds,
  foregrounds, borders, shadows `--shadow-xs…lg`, radii `--radius-xs…xl`, `--gradient-hero`,
  `--focus-ring`, `--chart-1…5`, `--appbar-height`, `--drawer-width*`, `--mobile-tabbar-height`)
  is the v2 contract pinned by `app/__tests__/themeTokens.test.ts`. Add new colours,
  spacing, radii or type sizes as tokens there, never as literals in a module.
- The privacy, cookie, terms, legal and copyright pages share `components/Legal/LegalPage.tsx`. When the app
  starts or stops storing something, or uses another outside service, update their text and the date in
  `components/Legal/legalInfo.ts`.
- Prefer `components/Elements` over local restyling.
- Headings use fluid `clamp()` scales, body copy uses `--leading-*`, interactive elements get a
  visible `:focus-visible` ring, and `prefers-reduced-motion` disables animation. The ambient
  background wash is decorative and derived from theme tokens — do not hard-code light/dark values.
- Round 2 visual language: sage canvas `--background` with a dot grid, white cards drawn with
  `--ring` plus a soft shadow (no borders), ink surfaces (`--ink*`, `--gradient-hero`) for the
  sidebar, footer and heroes, pill buttons (`--gradient-button`), tonal filled inputs
  (`--surface-input`), Manrope display headings (`--font-display`), radii up to `--radius-2xl`,
  page gutter `--gutter` and max width `--page-max` (2200px) so wide monitors are used. Global
  helpers: `.mr-surface` (card) and `.mr-eyebrow` (small uppercase label).
- Frame: `components/Navigation/SiteFrame` picks the frame. A signed-in user gets `AppShell` on
  **every** route except those in `FRAMELESS_ROUTES` (`showsAppFrame(pathname)` in
  `constants/path.ts`: login and register); everyone else gets the floating `AppBar` + the
  `Footer` that `getFooterVariant(pathname)` picks (`full` on the home, calculators, blog and about
  pages, `compact` elsewhere, none on sign-in and workspace routes). `AppShell` = fixed full-height ink `SideDrawer` (never sticky: it must not scroll with
  the page) + sticky `AppTopbar` (search, `QuickLinks`, currency, account) + compact footer
  (from 1024px; below that its links are in the "More" sheet) + `MobileTabBar`. Neither top bar sticks
  below 768px. The sidebar (`SidebarNav`) lists `APP_NAV_PAGES` plus a "Tools" group built by
  `toolNavPages()`. Route pages must not wrap themselves in a shell.
- Command palette: `components/CommandPalette` (`CommandPaletteProvider` in the root layout, opened
  with Ctrl/Cmd+K, "/" or `SearchTrigger`). Items come from `buildCommandItems` (workspace pages
  only when authenticated, then calculators, then general pages); uireload's `CommandPalette` searches
  and ranks them.
- Calculators: `CalculatorPageShell` renders header band → calculator →
  `RelatedCalculators` → `LearnSection` (`learn` article with a sticky TOC, `faqs` beside it on
  very wide screens). Every calculator body uses `components/Calculator/Workbench` (sticky inputs
  rail + fluid results). Returns calculators get a `growthSchedule()` (`sdk/finance/growth.ts`)
  rendered by `GrowthChart`/`GrowthTable`; the loan calculator adds `LoanBalanceChart`.
  `/calculators` is the client `CalculatorsHub` (search, category chips, shelves from
  `CALCULATOR_CATEGORIES`).
- Calculator catalog: `constants/calculatorCatalog.ts` is the one list of calculators (path,
  title, short label, category, icon, region `any`/`IN`/`USD`/`notUSD`, keywords, popular).
  `getToolLinks` (menus, Ctrl+K, related cards) and the `/calculators` hub both read it; add a
  calculator there first. The sidebar no longer lists calculators: it has one "Calculators"
  link, and the top bar / public navbar open `ToolsMenu`, a categorised mega menu with a filter,
  recent (`helpers/recentCalculators.ts`, paths only) or popular shortcuts.
- Engine calculators: simple calculators are declarative. A definition in
  `components/Calculators/definitions/*` lists fields and a pure `compute` (maths from `sdk/`)
  that returns headline, stats, breakdown, details, chart and table; `CalculatorEngine` renders
  it in the Workbench. Register it in `components/Calculators/registry.ts`, add copy and FAQs in
  `components/Calculators/content.ts`, and a two-line `app/<path>/page.tsx` using `EnginePage`.
  `registry.test.ts` checks every definition answers from its defaults in ₹ and $.
- Workspace screens use `components/Workspace` (`WorkspacePage`, `PageHeader`, `RecordCard`,
  `CardGrid`, `StatusPill`, `EmptyState`, `LoadingState`, `ErrorBanner`, `ConfirmDialog`,
  `FormStack`) and `hooks/Common/usePendingDelete` — never `window.confirm` or inline styles.
  Calculator pages use `components/Calculator` (`CalculatorPageShell`, `ReturnsSummary`,
  `ViewResultsButton`).
- Finance maths lives in `sdk/` (pure TypeScript, no React): `sdk/finance/loan.ts` (EMI, solve
  tenure/rate), `amortisation.ts`, `returns.ts`, `recurring.ts`, `growth.ts` (year-by-year schedules). Never re-implement a formula in
  a component.
- The public app bar is a floating translucent pill; `--appbar-height` is its offset. Sticky sidebars and
  overlays should account for that offset. The plain nav links scroll inside `.linkStrip`; the
  `ToolsMenu` is a sibling of that strip. Never put an `overflow` container around `ToolsMenu` —
  it would clip its absolutely-positioned dropdown panel.
- `components/Records/RecordTable/RecordTable.tsx` is uireload's `DataTable` for every record screen.
  `narrowColumns="cards"` turns the rows into labelled cards on a phone instead of scrolling sideways.
  Keep the caption, testids and actions intact.
- `components/Records/CompactRows` lays those cards out. Each column says where it goes on a phone with
  `phone` (`lead`, `plain`, `labelled`, `fact`, `hidden`); a tablet keeps the table and drops the
  `hidden` columns. Tables written by hand use `Table plain` from `components/Elements` with its `.stacked` class
  and `data-label` on each cell.
- The main figure of a page sits on `components/Common/HeroPanel`, the first line of a panel is
  `components/Common/PanelHead`, a card that leads to another page is `LinkCard`, and a file is chosen with
  `FilePicker` (both in `components/Elements`).
- Results use the shared pieces: `AmountBanner` (headline, with `previousAmount` struck through beside it),
  `SummaryList` (titled label and value lines) and `components/Common/FactGrid` (a few facts side by side).
- The loan summary leads with the latest EMI. `sdk/finance/loanChanges.ts` compares the edited schedule with the
  untouched one, for that figure and for the "After your changes" list.
- **Use only charts from uireload**: `LineChart`, `BarChart`, `PieChart`, and `Meter`, `BarList`, `Sparkline` and the others its
  docs list. Never add a chart library, and never draw a chart by hand in SVG, canvas or CSS. When uireload lacks a kind of
  chart, pick another one it has and report the gap. Pass `var(--chart-1…5)` as `color`, and a `formatValue`
  that is short for `axis`.
- Calculator tiles show the icon of `constants/calculatorCatalog.ts`. There are no tile pictures.
- A detail page with more than two header actions uses `PageActions` from `components/Workspace`: a phone
  shows the back arrow, the two main actions and a "More actions" menu.
- Pages show what they last loaded while a fresh request runs. Read account data with `useCachedRequest`,
  `useCachedList`, `useRecordSummary` or `useRecordCollection` (with a `cacheKey`), never with a bare effect, and
  show a loader only for their `isLoading`. The key must name everything the answer depends on. The cache
  (`helpers/localCache`) belongs to one user: `authContext` calls `setCacheOwner`, which empties it on sign-out
  and when someone else signs in. Call `forgetCached` for the list when a detail page deletes its record.
- Anything that sticks to the bottom of the screen adds `var(--bottom-inset, 0px)`, which is the height of
  the mobile tab bar where there is one.
- On a phone the site should feel like an installed app. The page's add button floats above the tab bar: `AddButton`
  in a page header and the `RecordToolbar` one do so by themselves (rules at the end of `app/globals.css`). What opens
  over a page calls `useBackToClose`, so that the back button or back swipe closes it: each open layer is an entry in the
  browser's history, on touch screens and on windows as narrow as a phone. `Dialog`, `Drawer`, `ConfirmDialog` and
  the command palette do so already. To change the address while a dialog is open, use `replaceAddress` from the same file,
  never a bare `history.replaceState`. `public/manifest.json` and `public/icons` are what the home screen uses.
- uireload makes its controls larger and the text of its fields 16px on a touch screen by itself. Touch sizes of our own
  go behind `@media (pointer: coarse)`, not behind a width: a laptop can have a touch screen.
- Responsive rules are additive: keep the existing class names in JSX and add media queries in the
  component's own CSS module. Never introduce fixed widths that can overflow a 320px viewport;
  prefer `max-width: 100%`, wrapping/flex-wrap and the shared spacing tokens.
- CSS changes must not change behaviour. Characterization tests for the shared pieces live beside
  them: `app/__tests__/themeTokens.test.ts` (palette + token contract),
  `components/Buttons/Buttons.test.tsx` (link/action/toggle behaviour),
  `components/CalculatorBannerItem/CalculatorBannerItem.test.tsx` (tile link, copy
  and icon), `app/calculators/__tests__/CalculatorsPage.component.test.tsx` (config-driven grid) and
  `components/Common/AppDialog/` (dialog name, dismissal, busy state, banners) plus
  `components/Records/RecordDialog/RecordDialog.test.tsx`. Run these before and after touching the
  design system, buttons, calculator tiles or dialogs.

## Authentication

- `services/apiClient.ts` is the single HTTP transport: `authRequest<T>()` sets
  `Authorization: Bearer …`, `credentials: "omit"`, unwraps `{success:true,data}`, and maps errors
  to `ApiError` with a stable `code`. Base URL comes from `NEXT_PUBLIC_API_URL` (default
  `http://localhost:3600`).
- `services/auth/tokenStorage.ts` stores `{accessToken, refreshToken, expiresIn, expiresAt, user}` in
  `localStorage` under `moneyreload.auth`; all access is SSR-guarded.
- `services/auth/auth.service.ts` implements register/login/refresh/logout/`fetchCurrentUser`;
  refresh is single-flight in a tab and, through a web lock, across tabs, because a refresh token is
  meant to be used once. The backend forgives a repeat within 60 seconds and treats a later one as theft.
- A login lasts 30 days from the last visit. Only a refusal from the backend ends it: a network or server
  error during a refresh must never clear the stored tokens.
- `contexts/authContext.tsx` (mounted in `app/layout.tsx`) owns the auth state machine, proactive
  refresh (60s early), reactive refresh on `token_expired`, cross-tab `storage` sync, and exposes
  **`authorisedRequest`**. Services receive that function as a parameter and never import React.
- A returning visitor is `authenticated` at once from the stored `user`, and the server confirms it in the background
  (`isConfirmed`); a refusal signs them out. `SiteFrame` mounts a workspace page only once the session is known.
- **A passkey signs in alone; a password needs a code too.** The API follows the rules of the owner's `authreload` package, so a rule
  is changed there and never worked around here. "Sign in with a passkey" (`LoginPanel`) calls `loginWithPasskey()` and needs nothing
  typed. `login()` and `register()` answer with a `SecondFactorStep` that holds no tokens:
  `components/SecondFactor/SecondFactorStepPanel.tsx` takes a passkey or a code, or sets up the first method of the account. It starts on the authenticator code; a passkey and a recovery code are buttons, and no passkey prompt opens without a click.
  `completeSignIn(result)` stores the session, and only after new recovery codes were shown, because `RequireAnonymous` leaves the
  page as soon as there is one.
- The calls are in `services/auth/secondFactor.service.ts` (`@simplewebauthn/browser`), and `helpers/secondFactorErrors.ts` has the
  copy for both the browser's errors and the API's. `useMethod` and `MethodFields` hold the chosen method, what is typed for it and
  the way to the others; sign-in, password change, forgotten password and the profile share them. With `withPassword`, a code also asks
  for the current password. A wrong code or password is shown on its field, anything else above the form. The six digits send
  themselves, so each form ignores a submit while it is busy or not complete.
- `components/Profile/SecurityPanel` adds, removes and replaces methods and renews codes. Each change is approved first, with what
  `components/SecondFactor/approvalMethods.ts` lists: a passkey, or the password with a code, and the password alone only for the first
  method. A passkey is asked for one purpose. Creating one has its own button: Safari refuses a second prompt without a click.
- The change-password dialog asks for the new password first, then for a passkey, or the current password with an authenticator code.
- `/forgot-password` (`components/ForgotPassword`) takes a passkey, or an authenticator code and a recovery code together. It shows one
  neutral message for every refusal of the codes: it must not tell whether an account
  exists, has a method or is paused. It opens no session and ends at `/login?notice=password_changed`; the texts for `notice` are in
  `constants/loginNotice.ts`, and nothing else from the address is shown.
- A passkey works on the address it was made on, so one from `localhost` does not open the live site. The QR code of an
  authenticator app holds its key: never send it to a service, and never offer it as a download.
- **Registration is closed.** `constants/registration.ts` reads `NEXT_PUBLIC_REGISTRATION_OPEN`; unless it is
  exactly `true`, `/register` shows `components/RegistrationClosed` and the sign-up links are hidden. The API
  decides for itself with its own `REGISTRATION_OPEN` (`403 registration_closed`), so reopening needs both.
- `components/RequireAuth/RequireAuth.tsx` guards private pages client-side;
  `components/RequireAnonymous/RequireAnonymous.tsx` guards login, register and the forgotten password. `middleware.ts` is
  **not** an auth guard — it only restricts `/addBlog` to localhost in development.
- A signed-in visitor belongs on `/overview`: `components/SignedInRedirect` sends `/` there, and the
  logo links there. `app/not-found.tsx` is the 404 page for every unknown route.
- Telegram pairing lives in `components/Profile/TelegramPanel/` and calls
  `services/auth/telegram.service.ts` through `authorisedRequest`. Error copy is in
  `helpers/apiErrors.ts` (including `telegram_not_configured` and 429 `Retry-After`).

## Financial data rules

- `/tasks` is where a bill, reminder or recurring item is marked paid, done or skipped. `/recurringItems` lists the items,
  sets them up and shows their payment history. Paying a recurring item that requires payment opens `RecurringPaymentDialog`, which
  creates its `/expenses` record; recurring items never create expenses on `/expenses` themselves. The API, `components/Dues` and the types still say "dues" for the entries of Tasks.
- `services/finance/records.ts` is the generic CRUD layer for loans/incomes/expenses/goals/
  investments/cards (plus nested card bills). Hooks in `hooks/Finance/` drive
  `components/Records/RecordsPage/RecordsPage.tsx`; per-resource config lives in
  `components/{Loans,Income,Expenses,Goals,Cards,Investments}/*Config.tsx`.
- All API money is **integer paise** (`150050` = ₹1,500.50). Format with `helpers/money.ts`; never
  divide interest rates by 100 in transport code.
- Server-computed fields (e.g. goal `progressPercent`, `remainingAmount`, `daysRemaining`, card bill
  `expenseId`) are read-only: never send them in create/update payloads. `compactPayload()` drops
  `undefined` keys in PATCH requests.
- `/overview` (`components/Overview`) sums up every feature, one panel each, and changes no record. `/profile` is the account only.
  Each panel reads its own data from the `/summary` endpoints; there is no combined dashboard endpoint. Expenses and loans are
  the exception: use `useMoneyHistory`, `useExpenseTotals` and `useLoanTotals`, because the summaries leave out amounts that are read from a loan or a saved calculation.

- `/salary` (`components/Salary`) feeds two other pages. The income tax calculator imports a year of it
  (`components/IncomeTax/SalaryImport`, also from `?salary=2026-27`), and the API works the provident fund out from it.
  A salary belongs to one employer and one financial year (`"2026-27"`, 1 April to 31 March). `sdk/finance/salary.ts`
  repeats only what a form previews; every saved figure comes from the API.
- `/provident-fund` shows the pension part (EPS) apart from the PF balance, because it is not money that can be withdrawn.
- `/gold` values the metal only. `sdk/finance/gold.ts` previews a bill with the same rounding as the API. The page asks for
  the first gold rate by itself, once; after that only "Refresh prices" does.
- `/investments` and the Overview panel add up deposits, stocks, funds, PF and gold. What has no price counts at its cost.
  `useInvestmentOverview().kinds` lists each kind once; `useChosenKinds` keeps which ones are left out on `/investments` only.
- Charts over time take `RangeTabs` and `formatChartPaise` from `components/Charts`. `InvestmentHistoryPanel` draws any set of kinds: the
  server sends stocks, funds, gold and PF, and `worthOverTime` adds the deposits. None of them fetches a price.
  The one total is `everything` of `useInvestmentOverview`; do not add the parts up again.
- `/budgets` (`components/Budgets`, sums in `sdk/finance/budget.ts`): a budget holds from its month until the next one starts,
  so a change never rewrites earlier months. Spending comes from `useMoneyHistory`, as on the Overview, and is never stored with the
  budget. A card bill is not spending. Without a total, only the limited categories count.
- `/net-worth` (`components/NetWorth/useNetWorth.ts`) adds `everything`, `totalOwed` of `useLoanTotals`, unpaid card bills and the
  user's own items (bank balance, property, money lent). Only those items are entered here. The hook saves one point for the
  current month, from this page and from the Overview, and never when a loan or a request could not be read.
- `useCachedRequest` shares one request between components that ask for the same key at the same moment. A key must therefore
  always mean the same request.

## Environment

- `NEXT_PUBLIC_API_URL` — backend base URL, read only in `services/apiClient.ts`, default
  `http://localhost:3600`. The backend CORS allow-list must include this origin.
- The site address is `constants/site.json`, read by `constants/site.ts` and `next-sitemap.config.js`. There is
  no `PROD_URL` variable. Never write the domain anywhere else.
- The owner's other projects (name, link, description, and whether the full footer lists them) are in
  `constants/projects.ts`. Never write a project's name or link anywhere else.
- `NEXT_PUBLIC_REGISTRATION_OPEN` — shows the sign-up form only when exactly `true`; unset in production.
- `NODE_ENV` — framework and the dev-only `/addBlog` guard.

## Shared vocabularies

- `types/contracts/*.generated.ts` are generated from `money-reload-server/contracts/moneyreload.contract.json`.
  Run `npm run contracts:generate` / `contracts:check`. Do not edit generated files.
- Routes and both navigation surfaces come from `constants/path.ts` (`PATHS`, `NAVIGATION_PAGES`): add a private
  page there and wrap its content in `RequireAuth`. `SiteFrame` adds the shell.

## Definition of done

`npx tsc --noEmit` and `npm run build` pass — the build is what validates
CSS Module `composes` paths. Relevant Jest suites pass (at minimum the component tests you touched
and the design-system characterization tests above), no existing auth or financial behaviour
changed, no new horizontal overflow at narrow widths, and any new authenticated call uses
`authorisedRequest`. Report pre-existing lint/test failures separately instead of bundling
unrelated fixes into the change.
