# Claude Code — money-reload-ui

This repository's canonical agent contract is **`AGENTS.md`** in this directory. Read it before
making changes. This file highlights the commands and rules that most often affect Claude Code
sessions; it does not replace `AGENTS.md`.

## Quick reference

- Stack: Next.js 16.2.1 App Router, React 19.2.4, TypeScript strict, uireload 0.8.2 (MUI 6 for tooltips, date pickers and icons), Jest 29 + jsdom.
- Style: 2 spaces, double quotes, `@/*` imports, CSS Modules + `components/Elements` (uireload), inline `type Props`.
- UI tokens live in `app/globals.css`; never change the existing brand/light/dark palette values.
  Compose shared CSS from `components/Common/PageStyles/` and `components/Common/DialogStyles/`
  instead of copying rules. One Inter font lives in `app/fonts.ts`; one `buildTheme` in
  `components/ThemeProvider/ThemeProvider.tsx`. The three button sizes wrap
  `components/Buttons/Button/Button.tsx`. All dialogs use `components/Common/AppDialog/`
  (`AppDialog` + `DialogBanner`) instead of a raw `Dialog`.
- All authenticated frontend calls go through `useAuth().authorisedRequest` from
  `contexts/authContext.tsx`. Never call `authRequest` directly from a feature component/service.
- Tokens live in `localStorage` under `moneyreload.auth` (`services/auth/tokenStorage.ts`). Do not
  log them or move them into source.
- The website is the primary product: do not change existing financial calculations, validation,
  API contracts or login/register/refresh/logout behaviour for Telegram's sake.
- No AI/LLM code in this phase.
- Never edit `.next/**` or `tsconfig.tsbuildinfo`.

## Commands

```bash
npm run dev                 # next dev --turbopack -p 3500 (http://localhost:3500)
npx tsc --noEmit
npm run build               # postbuild runs next-sitemap; set PROD_URL first
npm test                    # jest
npm test -- --runInBand
npx eslint .                # use this instead of `npm run lint`
```

Baseline: `npm run lint` is broken because Next 16 removed `next lint`, and `npx eslint .` fails on
an existing circular config. `npm test -- --runInBand` is green: **81 suites / 862 tests**, 0
failures. Legacy page suites were consolidated into table-driven suites under `app/__tests__/`;
`tests/utils/renderPageWithProviders.tsx` is the shared page renderer. Keep the suite green.

## Where things live

- `app/**/page.tsx` → PascalCase `PageName.tsx` (+ `.module.css`, `__tests__/`, `.data.tsx`).
  Cross-page suites live in `app/__tests__/`; `tests/` holds helpers only.
- `components/<Feature>/Component.tsx` with co-located CSS module and `__tests__/`.
- `services/apiClient.ts` (transport), `services/auth/*` (auth + Telegram pairing),
  `services/finance/records.ts` (generic CRUD), `contexts/authContext.tsx`, `helpers/apiErrors.ts`,
  `types/AuthTypes.ts` / `types/FinanceTypes.ts`, `hooks/Finance/*`.
- `sdk/finance/*` — pure finance maths (loan solve modes, amortisation, returns, recurring costs,
  year-by-year growth schedules).
- `components/Workspace/*` — signed-in page frame, cards, states and confirm dialog;
  `components/Navigation/*` — `SiteFrame` picks the frame: signed-in users get the app shell
  (fixed ink sidebar, topbar, quick links) everywhere except login/register (`showsAppFrame`);
  `components/CommandPalette/*` — Ctrl/Cmd+K search; `components/Calculator/*` — calculator
  page shell, `Workbench` layout, growth charts/tables and shared summaries;
  `components/Calculator/Engine` + `components/Calculators/*` — declarative calculators
  (definition + content + `EnginePage`); `constants/calculatorCatalog.ts` — the calculator list.

## Review checklist before finishing

1. `npx tsc --noEmit` and `npm run build` (with `PROD_URL` set) pass. The build is the only check
   that catches a broken `composes:` path in a CSS Module.
2. Relevant Jest suites pass, including `components/ThemeProvider` and `components/Buttons`; new
   tests follow existing co-location rules. Run characterization tests before and after styling
   refactors.
3. No new `react-hooks/exhaustive-deps` suppression.
4. Money stays in integer paise; server-computed fields are never sent.
5. No existing website or auth behaviour was altered without explicit justification. Styling stays
   theme-aware: use tokens, keep the palette values, and avoid fixed widths that overflow phones.
6. The Telegram Profile panel is not rewritten; only its existing behaviour is preserved.
