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
- Preserve the existing authentication implementation. All authenticated calls must go through the
  `authorisedRequest` function provided by `contexts/authContext.tsx`.
- Do not rewrite the existing Telegram Profile panel without a concrete, justified bug.

## Commands

```bash
npm install
npm run dev            # next dev --turbopack (http://localhost:3000)
npm run build          # next build, then postbuild -> next-sitemap (needs PROD_URL)
npm run start          # next start
npm test               # jest
npm run test:watch
npx tsc --noEmit       # TypeScript check
npx eslint .           # flat config in eslint.config.mjs
```

Known baseline issues (do **not** silently "fix" unrelated problems):

- `npm run lint` is broken: it calls `next lint`, which was removed in Next 16. Use `npx eslint .`.
- Direct `npx eslint .` currently fails on an existing circular plugin/config reference.
- `npm test -- --runInBand` has 13 pre-existing failing suites (legacy page tests with TDZ mock
  errors, missing `AuthProvider` in `tests/utils/renderPage.tsx`, jsdom canvas, React hook-call
  errors) and one assertion drift in `ImportLoanDialog.test.tsx`. 55 suites / 631 tests pass.
  Component-level tests are the reliable baseline.
- `npm run build` compiles and typechecks successfully; `postbuild` (`next-sitemap`) fails locally
  when `PROD_URL` is unset.

## Toolchain and conventions

- Next **16.2.1** (App Router, `output: "standalone"`, Turbopack dev), React **19.2.4**,
  TypeScript **5.7** with `strict: true`, Jest 29 + jsdom, Testing Library, MUI 6
  (`@mui/material`, `@mui/icons-material`, x-date-pickers 7), dayjs, recharts, framer-motion.
- **2 spaces and double quotes** in production code; Prettier defaults apply (`.prettierrc` only
  overrides MDX `printWidth: 1000`). Legacy `app/**/__tests__/*.tsx` files use tabs; do not copy
  that style into new code.
- Use the `@/*` path alias (maps to repo root) for cross-folder imports; use relative paths only
  for a component's own CSS module and sibling files.
- Components are PascalCase folders with `Component.tsx` + `Component.module.css` when styled.
  Route folders contain `page.tsx` plus a PascalCase `PageName.tsx`, its CSS module, and commonly
  `__tests__/PageName.test.tsx` + `PageName.data.tsx`. Component tests are co-located with the
  component (e.g. `components/Profile/TelegramPanel/__tests__/`). `tests/` holds shared helpers
  (`tests/utils/renderPage.tsx`, `tests/factories/authFactories.ts`), not suites.
- Props types are declared inline as `type Props = {…}` in the component file. A separate
  `*.types.ts` is used only when a type is genuinely shared across components. Prefer `type`
  aliases; existing `interface` declarations (global augmentation, motion props) are exceptions.
- Interactive components and every private page use `"use client"`; most of this app is
  client-side. Do not convert a page to a Server Component without verifying auth and context
  dependencies.
- `react-hooks/exhaustive-deps` is configured as **error**. Do not add new suppressions; a handful
  of existing ones are legacy. `eslint.config.mjs` uses `next/core-web-vitals` + `next/typescript`.
- CSS Modules use variables from `app/globals.css`; MUI theming lives in
  `components/ThemeProvider/ThemeProvider.tsx` with `AppRouterCacheProvider` in `app/layout.tsx`.

## Authentication

- `services/apiClient.ts` is the single HTTP transport: `authRequest<T>()` sets
  `Authorization: Bearer …`, `credentials: "omit"`, unwraps `{success:true,data}`, and maps errors
  to `ApiError` with a stable `code`. Base URL comes from `NEXT_PUBLIC_API_URL` (default
  `http://localhost:7000`).
- `services/auth/tokenStorage.ts` stores `{accessToken, refreshToken, expiresIn, expiresAt}` in
  `localStorage` under `moneyreload.auth`; all access is SSR-guarded.
- `services/auth/auth.service.ts` implements register/login/refresh/logout/`fetchCurrentUser`;
  refresh is single-flight because concurrent refreshes are treated as token reuse by the backend.
- `contexts/authContext.tsx` (mounted in `app/layout.tsx`) owns the auth state machine, proactive
  refresh (60s early), reactive refresh on `token_expired`, cross-tab `storage` sync, and exposes
  **`authorisedRequest`**. Services receive that function as a parameter and never import React.
- `components/RequireAuth/RequireAuth.tsx` guards private pages client-side;
  `components/RequireAnonymous/RequireAnonymous.tsx` guards login/register. `middleware.ts` is
  **not** an auth guard — it only restricts `/addBlog` to localhost in development.
- Telegram pairing lives in `components/Profile/TelegramPanel/` and calls
  `services/auth/telegram.service.ts` through `authorisedRequest`. Error copy is in
  `helpers/apiErrors.ts` (including `telegram_not_configured` and 429 `Retry-After`).

## Financial data rules

- `services/finance/records.ts` is the generic CRUD layer for loans/incomes/expenses/goals/
  investments/cards (plus nested card bills). Hooks in `hooks/Finance/` drive
  `components/Records/RecordsPage/RecordsPage.tsx`; per-resource config lives in
  `components/{Loans,Income,Expenses,Goals,Cards,Investments}/*Config.tsx`.
- All API money is **integer paise** (`150050` = ₹1,500.50). Format with `helpers/money.ts`; never
  divide interest rates by 100 in transport code.
- Server-computed fields (e.g. goal `progressPercent`, `remainingAmount`, `daysRemaining`, card bill
  `expenseId`) are read-only: never send them in create/update payloads. `compactPayload()` drops
  `undefined` keys in PATCH requests.
- `components/Profile/ProfilePage.tsx` assembles its overview from several `/summary` endpoints;
  there is no combined dashboard endpoint.

## Environment

- `NEXT_PUBLIC_API_URL` — backend base URL, read only in `services/apiClient.ts`, default
  `http://localhost:7000`. The backend CORS allow-list must include this origin.
- `PROD_URL` — canonical URLs, metadata, Open Graph, sitemap (`postbuild`) and footer links. Set it
  locally (e.g. `http://localhost:3000`) when running a build.
- `NODE_ENV` — framework and the dev-only `/addBlog` guard.

## Definition of done

`npx tsc --noEmit` and `npm run build` pass, relevant Jest suites pass (at minimum the component
tests you touched), no existing auth or financial behaviour changed, and any new authenticated call
uses `authorisedRequest`. Report pre-existing lint/test failures separately instead of bundling
unrelated fixes into the change.
