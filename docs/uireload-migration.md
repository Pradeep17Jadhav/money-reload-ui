# uireload in MoneyReload

The move from MUI to `uireload` is finished (December 2026, now on 0.11.0): MUI, emotion, framer-motion and
Recharts are gone. The
look, the theme and the behaviour stay MoneyReload's own. Where uireload has a fitting component it is used, also
when it looks a little different. Which component to pick is in `node_modules/uireload/dist/docs/llms.txt`.

## How it is wired

- `components/Elements` holds the app's controls, each a thin layer over uireload. Screens import
  from there.
- `app/layers.css` ranks the style layers. The app's own CSS Modules are not in a layer, so they
  win over uireload without `!important`.
- `app/uireloadTheme.css` hands the tokens of `app/globals.css` to uireload's `--uir-*` variables.
- `Tooltip` and the icons (`uireload/icons/<Name>`) come straight from uireload. A Server Component
  imports components from a file with `"use client"`, such as `components/Elements/primitives.ts`.
- `tone`, `variant` and `size` are uireload's own typed strings. Do not repeat them in constants.
  A map from an app status to a tone ends with `satisfies Record<Status, Tone>`.

## Theme, hooks and utilities in use

| uireload | Where |
| --- | --- |
| Theme variables (`--uir-*`) and `@layer uireload` | `app/uireloadTheme.css`, `app/layers.css`; light and dark follow `globals.css` |
| `Tone` and the props types | `constants/records.ts`, `components/Elements` |
| `useMediaQuery` | dialogs, scroll button, loan amortisation table |
| `useInterval` | price refresh on the stock pages |
| `useHotkey` | Ctrl/Cmd+K and `/` for the command palette |
| `useStoredState` | collapsed sidebar, chosen holdings columns; the stored format is the same |
| `useClipboard` | copy button in `TelegramPanel` |

## Components behind the shared pieces

| Shared piece | uireload |
| --- | --- |
| Every button, `AddButton`, `AuthSubmitButton`, `ViewResultsButton` | `Button`, `IconButton` |
| `AmountBanner`, `HeroPanel`, dashboard and investment tiles | `MetricPanel` |
| Account menu (`ProfileMenu`) | `UserMenu` |
| `PageHeader` of the workspace, `CalculatorPageHeader` | `PageHeader` |
| `Section`, `PanelHead` | `SectionHeader` |
| `Footer` | `PageFooter` |
| `LinkCard` (dashboard links, market tiles, related calculators, home page tiles) | `ActionCard` |
| `CodeField` (codes of an authenticator app) | `OneTimeCodeField` |
| `AuthenticatorSetup` (key of an authenticator app) | `QRCode`, `CopyButton` |
| `RecoveryCodes` | `CopyButton` |
| `SecurityPanel` (sign-in security on the profile) | `List`, `Alert` |
| `ForgotPasswordPanel` | `Stepper`, `Alert` |
| Home page | `StatGroup`, `StepCards`, `FeatureList`, `CheckList`, `CallToAction` |
| `CategoryBars` | `BarList` |
| `FilePicker` (holdings import) | `FileUpload` |
| `ToggleRow` | `SettingRow` |
| `StepShell` | `Stepper` |
| `SignedMoney`, `SignedPercent` | `TrendValue` |
| `TagPicker` | `ToggleButton` |
| `SummaryList`, `FactGrid` | `KeyValueList` |
| Calculator tiles, search and category filter | `ActionCard`, `FilterBar` |
| `InvestmentTypeTabs`, tabs of the home page calculator | `TabBar` through `SegmentedTabs` |
| Schedules, purchase and sale tables | `Table` |
| `ScheduleChart`, `SeriesChart`, `LoanBalanceChart`, `ValueHistoryChart`, winners and losers | `LineChart`, `BarChart` |
| `ProgressChart` (how a total splits) | `PieChart` |
| Notes in the calculators | `Alert` |

## Looked at and kept

| What | Why |
| --- | --- |
| `SelectionButtonsSet` | the caller decides which buttons are active, which can be none |
| `AppShell` | uireload's `AppShell` would replace the frame that also holds the footer, the ink colours and the 1024px breakpoint, and add nothing |
| `AppTopbar`, `AppBar`, `ToolsMenu` | search, currency and account beside a wide calculators menu; `Navbar` has no place for that menu |
| `EntityCard` | already draws the shared `RecordCard`, which is uireload's |
| `IndexStrip` | up to six indices in one row that scrolls on a phone; `StatGroup` wraps to more rows |
| Slider and field of the calculators | the slider moves on a curved scale, which uireload's `PresetSlider` does not have |
| Advance / decline bar | the unchanged share is left empty on purpose |
| `BankLogo` | bank pictures |
| Heatmap of today's moves | its tiles are links, sized by value; `HeatmapChart` draws an even grid |
| Theme | the app follows the system setting through its own tokens, so `ThemeSwitch` and `useColorScheme` have nothing to do |
| Search delay in `SchemePicker` and `SymbolPicker` | it also cancels a request that is out of date, so `useDebouncedValue` would only replace half |
| `localCache`, currency and sign-in storage | values expire, or are stored as plain text that `useStoredState` cannot read |
| Headings and text of the articles, legal pages and blog | plain HTML in Server Components, already styled by the page |
| `SearchTrigger`, menu buttons of the frame | their look or the element they are drawn as is part of the layout they sit in |
| `ListRow` (Dues, and deposits and expenses on a phone) | the whole row is one button, with a picture, a figure and a calendar leaf in it |
