# Claude Code — money-reload-ui

This repository's canonical agent contract is **`AGENTS.md`** in this directory. Read it before
making changes. This file highlights the commands and rules that most often affect Claude Code
sessions; it does not replace `AGENTS.md`.

## Quick reference

- Stack: Next.js 16.2.1 App Router, React 19.2.4, TypeScript strict, MUI 6, Jest 29 + jsdom.
- Style: 2 spaces, double quotes, `@/*` imports, CSS Modules + MUI, inline `type Props`.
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
npm run dev                 # next dev --turbopack
npx tsc --noEmit
npm run build               # postbuild runs next-sitemap; set PROD_URL first
npm test                    # jest
npm test -- --runInBand
npx eslint .                # use this instead of `npm run lint`
```

Pre-existing baseline to preserve: `npm run lint` is broken because Next 16 removed `next lint`;
`npx eslint .` fails on an existing circular config; 13 legacy Jest suites fail for unrelated
reasons (TDZ mocks, missing `AuthProvider`, jsdom canvas, Invalid hook call). Do not fix those
unless the change directly depends on them.

## Where things live

- `app/**/page.tsx` → PascalCase `PageName.tsx` (+ `.module.css`, `__tests__/`, `.data.tsx`).
- `components/<Feature>/Component.tsx` with co-located CSS module and `__tests__/`.
- `services/apiClient.ts` (transport), `services/auth/*` (auth + Telegram pairing),
  `services/finance/records.ts` (generic CRUD), `contexts/authContext.tsx`, `helpers/apiErrors.ts`,
  `types/AuthTypes.ts` / `types/FinanceTypes.ts`, `hooks/Finance/*`.

## Review checklist before finishing

1. `npx tsc --noEmit` and `npm run build` pass.
2. Relevant Jest suites pass; new tests follow existing co-location rules.
3. No new `react-hooks/exhaustive-deps` suppression.
4. Money stays in integer paise; server-computed fields are never sent.
5. No existing website or auth behaviour was altered without explicit justification.
