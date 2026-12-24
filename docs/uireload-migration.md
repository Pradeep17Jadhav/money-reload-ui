# From MUI to uireload

Status on 24 December 2026, with `uireload` 0.8.2. The look, the theme and the behaviour stay
MoneyReload's own. Where uireload has a fitting component it is used, also when it looks a little different.

## How it is wired

- `components/Elements` holds the app's controls, each a thin layer over uireload. Screens import
  from there.
- `app/layers.css` ranks the style layers. The app's own CSS Modules are not in a layer, so they
  win over uireload without `!important`.
- `app/uireloadTheme.css` hands the tokens of `app/globals.css` to uireload's `--uir-*` variables.
- uireload 0.8.2 does not mark its components as client code. A Server Component must therefore
  import them from a file with `"use client"`, such as `components/Elements/primitives.ts`.
- `tone`, `variant` and `size` are uireload's own typed strings. Do not repeat them in constants.
  A map from an app status to a tone ends with `satisfies Record<Status, Tone>`.

## Components

The number is how often the component was used before the move.

| MUI | Used | Now |
| --- | --- | --- |
| TextField, InputAdornment | 83, 10 | `TextField` (uireload `Textbox`) |
| Select, MenuItem, FormControl, InputLabel | 23, 54, 16, 16 | `SelectField` (uireload `Select`), choices as an `options` list |
| Autocomplete | 2 | `SearchField` (uireload `Combobox`) |
| Button | 19 | `ActionButton` (uireload `Button`) |
| IconButton | 20 | `IconButton` |
| Dialog, DialogTitle, DialogContent, DialogActions | 2, 23, 23, 18 | `Dialog` and its parts, through `AppDialog` |
| Drawer, Popover | 3, 3 | `Drawer`, `Popover` |
| Snackbar, Alert | 2, 3 | `Toast` (uireload `Snackbar`), `DialogBanner` (uireload `Alert`) |
| CircularProgress | 16 | `Spinner` |
| Checkbox, Radio, RadioGroup, Switch, FormControlLabel | 8, 4, 2, 1, 11 | `Checkbox`, `RadioGroup`, `Switch`, which carry their own label |
| Slider | 2 | `Slider` |
| Table and its parts, TableContainer | 48, 5 | `Table` and its parts |
| Avatar, Collapse, Pagination | 6, 1, 1 | the uireload component, through `primitives.ts` |
| Accordion | 1 | uireload `Accordion` |
| Grid, Box, Typography | 6, 2, 3 | plain elements and CSS Modules |

## The app's own UI, replaced

| Was | Now |
| --- | --- |
| Empty state in `Workspace/States` | `EmptyState` |
| `Badge` in `RecordTable` (all status labels) | `Badge` |
| `TenurePie`, a hand-drawn SVG | `ProgressRing` |
| `MonthYearPicker`, two buttons and a label | `PeriodNavigator` |
| Breadcrumb of `CalculatorPageHeader` | `Breadcrumbs` |
| "On this page" list of `LearnSection` | `TableOfContents` |
| `CommandPalette`, with its own search ranking | `CommandPalette` |
| `SegmentedTabs`, with a marker from framer-motion | `TabBar` as `pill`; its marker glides too, so `framer-motion` is gone |
| `SummaryTiles` | `MetricPanel`, `Alert` |
| `RecordTable`, `HoldingsTable` | `DataTable`, with `narrowColumns="cards"` for phones |
| `RecordCard` | `RecordCard` |
| `StatusPill` | `Badge` |
| `ConfirmDialog` | `ConfirmDialog` |
| Password fields | `PasswordField` |
| Month of a loan start and of a prepayment | `MonthField` (uireload `MonthPicker`) |
| Tables of the blog posts | `BlogTable` (uireload `Table`) |

Most keep their file name and props, so the screens that use them changed little.

## Theme, hooks and utilities in use

| uireload | Where |
| --- | --- |
| Theme variables (`--uir-*`) and `@layer uireload` | `app/uireloadTheme.css`, `app/layers.css`; light and dark follow `globals.css` |
| `Tone` and the props types | `constants/records.ts`, `components/Elements` |
| `useMediaQuery` | dialogs, scroll button, loan amortisation table |
| `usePrefersDark` | `ArticleAd`, `CalculatorBannerItem` |
| `useInterval` | price refresh on the stock pages |
| `useHotkey` | Ctrl/Cmd+K and `/` for the command palette |
| `useStoredState` | collapsed sidebar, chosen holdings columns; the stored format is the same |
| `useClipboard` | copy button in `TelegramPanel` |

## Looked at and kept

| What | Why |
| --- | --- |
| `SelectionButtonsSet` | the caller decides which buttons are active, which can be none |
| `SideDrawer`, `SidebarNav`, `MobileTabBar`, `AppTopbar`, `ToolsMenu` | the app's frame, a step of its own after the icons |
| `EntityCard`, `PortfolioHero`, `StepShell` | layout and brand look, with hardly any logic to hand over |
| Slider and field of the calculators | the slider moves on a curved scale, which uireload's `PresetSlider` does not have |
| Advance / decline bar | the unchanged share is left empty on purpose |
| `BankLogo`, charts | images and recharts |
| `ThemeProvider` | the app follows the system setting through its own tokens, so `ThemeSwitch` and `useColorScheme` have nothing to do |
| Search delay in `SchemePicker` and `SymbolPicker` | it also cancels a request that is out of date, so `useDebouncedValue` would only replace half |
| `localCache`, currency and sign-in storage | values expire, or are stored as plain text that `useStoredState` cannot read |

## Still on MUI, and why

| What | Why | Can move when |
| --- | --- | --- |
| `Tooltip` | in 0.8.2 the wrapper of a tooltip takes the focus too, which adds a tab stop to every button | uireload 0.9.0 is published |
| `DatePicker`, `LocalizationProvider`, also for the statement month of `CardBillDialog` | in 0.8.2 `DateField` does not report a typed date that is not valid, and the forms need that | uireload 0.9.0 is published |
| `ThemeProvider`, `useMediaQuery` in `ThemeProvider.tsx`, `AppRouterCacheProvider` | the two above need them | those two are gone |
| `@mui/icons-material` | the icons are a step of their own | uireload 0.9.0 is published |

The emotion packages stay for as long as `@mui/material` does.

## Step 4, once uireload 0.9.0 is published

1. Install 0.9.0 and run the type check and the tests.
2. Replace the icons, by the table below. The type `SvgIconProps` in `constants/tagIcons.tsx` becomes `IconProps`.
3. Replace `Tooltip`. Around a button it now belongs to the button: no extra tab stop, and no box around it.
   `title` is `label` there, and `placement` is `inline-start` or `inline-end` for left or right.
4. Replace the day pickers with `DateField`, and hold back saving with `onInvalidChange`. The value is a string,
   `YYYY-MM-DD`, and no longer a dayjs object.
5. Look at the statement month of `CardBillDialog`. `MonthPicker` is chosen and not typed, so it can use `MonthField`.
6. Remove the MUI theme, `AppRouterCacheProvider`, `@mui/*` and `@emotion/*`.
7. Clean up what 0.8.2 made necessary: in `TextField.module.css` the blocks for autofill and for the hint without a label go,
   the `Backdrop` in `Popover` becomes `backdrop="clear"`, `createFocusRefs` and `useInnerLayerPress` in `Dialog` become
   `initialFocus="container"`, `SelectField` no longer needs its own `onBlur`, and its blank message is `reserveHelperSpace`,
   the label that `SelectField` and `SearchField` place on the edge is `floatingLabel`, `keepAll` in `SearchField` is
   `filterOptions={false}` and its hidden empty list `noOptionsText={null}`, `Slider` takes a plain number and `hideLabel`,
   `scrollIntoView` in `jest.setup.ts` is not needed, `primitives.ts` is not needed when a page imports from
   `uireload/components/<name>`, the nine derived colours of each tone in `uireloadTheme.css` can come from
   `uireload/tones.css`, and `DistributiveOmit` in `SelectField` from `OmitProps`. The minute that `RegisterPanel.test.tsx` and
   `EditProfileDialog.test.tsx` allow can go down too: closed lists no longer draw their options.
8. Test by hand: forms with dates, tables on a phone, the palette and the dialogs.

## Small differences you may notice

- Dropdown arrows and checkboxes are drawn by uireload.
- The month switcher has plain arrow buttons in the same style.
- "Copied" on the Telegram button turns back into "Copy link" after two seconds.
- Avatars are brand green, as `globals.css` always asked; MUI's grey used to win.
- A money field shows its label in the field until it has a value.
- The filter panel opens under its button instead of at the far right.
- The command palette ranks its results in uireload's way.
- Tables, tabs and tiles have uireload's spacing.
- An email field left empty on the register form now shows its message.

## Icons, for uireload 0.9.0

Not replaced yet. When 0.9.0 is out, swap each import as below, then remove `@mui/icons-material`.

| MUI icon                          | uireload icon              | Status           |
| --------------------------------- | -------------------------- | ---------------- |
| `AccessTime`                      | `ClockFilled`              | exists           |
| `AccountBalance`                  | `BankFilled`               | exists           |
| `AccountBalanceOutlined`          | `BankOutlined`             | exists           |
| `AccountBalanceRounded`           | `BankFilled`               | exists           |
| `AccountBalanceWallet`            | `WalletFilled`             | exists           |
| `AccountBalanceWalletOutlined`    | `WalletOutlined`           | exists           |
| `AccountCircleOutlined`           | `AccountCircleOutlined`    | exists           |
| `Add`                             | `Add`                      | exists           |
| `AddRounded`                      | `Add`                      | exists           |
| `AddShoppingCartOutlined`         | `CartAddOutlined`          | exists           |
| `AirlineSeatReclineNormal`        | `SeatFilled`               | exists           |
| `Apartment`                       | `ApartmentFilled`          | exists           |
| `ApartmentRounded`                | `ApartmentFilled`          | exists           |
| `Apple`                           | `AppleFilled`              | exists           |
| `Apps`                            | `AppsFilled`               | exists           |
| `AppsRounded`                     | `AppsFilled`               | exists           |
| `ArrowBackRounded`                | `ArrowLeft`                | exists           |
| `ArrowDownwardRounded`            | `ArrowDown`                | exists           |
| `ArrowForwardRounded`             | `ArrowRight`               | exists           |
| `ArrowOutwardRounded`             | `ArrowUpRight`             | exists           |
| `ArticleOutlined`                 | `ArticleOutlined`          | exists           |
| `AutoAwesome`                     | `AISparkleFilled`          | exists           |
| `AutoGraphRounded`                | `AutoGraph`                | exists           |
| `AutorenewOutlined`               | `Sync`                     | exists           |
| `AutorenewRounded`                | `Sync`                     | exists           |
| `BadgeRounded`                    | `IdCardFilled`             | exists           |
| `BeachAccessRounded`              | `UmbrellaFilled`           | exists           |
| `Biotech`                         | `MicroscopeFilled`         | exists           |
| `Bolt`                            | `BoltFilled`               | exists           |
| `BookmarkAddOutlined`             | `BookmarkAddOutlined`      | exists           |
| `BugReport`                       | `BugFilled`                | exists           |
| `Build`                           | `BuildFilled`              | exists           |
| `Business`                        | `BusinessFilled`           | exists           |
| `Cake`                            | `CakeFilled`               | exists           |
| `CalculateRounded`                | `CalculatorFilled`         | exists           |
| `CalendarToday`                   | `CalendarTodayFilled`      | exists           |
| `CallSplitOutlined`               | `Split`                    | exists           |
| `CandlestickChartOutlined`        | `CandlestickChartOutlined` | exists           |
| `Celebration`                     | `CelebrateFilled`          | exists           |
| `Chair`                           | `ChairFilled`              | exists           |
| `CheckCircleRounded`              | `CheckCircleFilled`        | exists           |
| `Checkroom`                       | `Hanger`                   | exists           |
| `ChevronRightRounded`             | `ChevronRight`             | exists           |
| `ChildCare`                       | `BabyFilled`               | exists           |
| `CloseRounded`                    | `Close`                    | exists           |
| `CompareArrowsRounded`            | `CompareArrows`            | exists           |
| `Computer`                        | `ComputerFilled`           | exists           |
| `Construction`                    | `ConstructionFilled`       | exists           |
| `ContentCut`                      | `CutFilled`                | exists           |
| `Cookie`                          | `CookieFilled`             | exists           |
| `CreditCard`                      | `CreditCardFilled`         | exists           |
| `CreditCardOutlined`              | `CreditCardOutlined`       | exists           |
| `CreditCardRounded`               | `CreditCardFilled`         | exists           |
| `CurrencyBitcoin`                 | `CurrencyBitcoin`          | exists           |
| `CurrencyRupee`                   | `CurrencyRupee`            | exists           |
| `DeleteOutline`                   | `DeleteOutlined`           | exists           |
| `DeleteOutlineOutlined`           | `DeleteOutlined`           | exists           |
| `DeleteOutlineRounded`            | `DeleteOutlined`           | exists           |
| `DeliveryDining`                  | `DeliveryFilled`           | exists           |
| `DescriptionOutlined`             | `FileTextOutlined`         | exists           |
| `Devices`                         | `DevicesFilled`            | exists           |
| `Diamond`                         | `DiamondFilled`            | exists           |
| `DirectionsBus`                   | `BusFilled`                | exists           |
| `DirectionsCar`                   | `CarFilled`                | exists           |
| `DirectionsWalk`                  | `WalkFilled`               | exists           |
| `DonutSmallOutlined`              | `DonutChart`               | exists           |
| `Edit`                            | `EditFilled`               | exists           |
| `EditNoteRounded`                 | `EditNoteFilled`           | exists           |
| `EditOutlined`                    | `EditOutlined`             | exists           |
| `Egg`                             | `EggFilled`                | redrawn in 0.9.0 |
| `ElderlyRounded`                  | `ElderlyFilled`            | exists           |
| `ErrorOutlineRounded`             | `ErrorOutlined`            | exists           |
| `Event`                           | `EventFilled`              | exists           |
| `EventRepeatOutlined`             | `EventRepeatOutlined`      | exists           |
| `EventRepeatRounded`              | `EventRepeatFilled`        | exists           |
| `ExpandMore`                      | `ChevronDown`              | exists           |
| `FamilyRestroom`                  | `FamilyFilled`             | exists           |
| `FileDownloadOutlined`            | `Download`                 | exists           |
| `FilterList`                      | `FilterList`               | exists           |
| `FitnessCenter`                   | `DumbbellFilled`           | exists           |
| `FlagOutlined`                    | `FlagOutlined`             | exists           |
| `FlagRounded`                     | `FlagFilled`               | exists           |
| `Flight`                          | `FlightFilled`             | exists           |
| `FreeBreakfast`                   | `BreadFilled`              | exists           |
| `Gavel`                           | `GavelFilled`              | exists           |
| `GavelOutlined`                   | `GavelOutlined`            | exists           |
| `GridViewRounded`                 | `GridViewFilled`           | exists           |
| `Groups`                          | `GroupsFilled`             | exists           |
| `Hiking`                          | `HikingFilled`             | exists           |
| `Home`                            | `HomeFilled`               | exists           |
| `HomeWorkRounded`                 | `HomeWorkFilled`           | exists           |
| `Hotel`                           | `HotelFilled`              | exists           |
| `House`                           | `CottageFilled`            | exists           |
| `InboxOutlined`                   | `InboxOutlined`            | exists           |
| `InfoOutlined`                    | `InfoOutlined`             | exists           |
| `InsightsOutlined`                | `InsightsOutlined`         | exists           |
| `KeyRounded`                      | `KeyFilled`                | exists           |
| `KeyboardArrowDown`               | `ChevronDown`              | exists           |
| `KeyboardArrowUp`                 | `ChevronUp`                | exists           |
| `KeyboardDoubleArrowLeftRounded`  | `ChevronsLeft`             | exists           |
| `KeyboardDoubleArrowRightRounded` | `ChevronsRight`            | exists           |
| `Kitchen`                         | `FridgeFilled`             | exists           |
| `Laptop`                          | `LaptopFilled`             | exists           |
| `LiveTv`                          | `TvFilled`                 | exists           |
| `LocalBar`                        | `CocktailFilled`           | exists           |
| `LocalCafe`                       | `CoffeeFilled`             | exists           |
| `LocalDining`                     | `RestaurantFilled`         | exists           |
| `LocalDrink`                      | `DrinkFilled`              | exists           |
| `LocalFlorist`                    | `FlowerFilled`             | exists           |
| `LocalGasStation`                 | `FuelFilled`               | exists           |
| `LocalHospital`                   | `HospitalFilled`           | exists           |
| `LocalLaundryService`             | `LaundryFilled`            | exists           |
| `LocalShipping`                   | `TruckFilled`              | exists           |
| `LocalTaxi`                       | `TaxiFilled`               | exists           |
| `LockClockRounded`                | `LockClockFilled`          | exists           |
| `Logout`                          | `Logout`                   | exists           |
| `LogoutRounded`                   | `Logout`                   | exists           |
| `LunchDining`                     | `BurgerFilled`             | exists           |
| `MedicalServices`                 | `MedicalKitFilled`         | exists           |
| `Medication`                      | `PillFilled`               | exists           |
| `MenuBook`                        | `BookOpenFilled`           | exists           |
| `MenuRounded`                     | `Menu`                     | exists           |
| `MonetizationOn`                  | `CoinFilled`               | exists           |
| `MoreHoriz`                       | `MoreHoriz`                | exists           |
| `Movie`                           | `MovieFilled`              | exists           |
| `NorthEastRounded`                | `ArrowUpRight`             | exists           |
| `Paid`                            | `CoinFilled`               | exists           |
| `Palette`                         | `PaletteFilled`            | exists           |
| `PauseOutlined`                   | `PauseOutlined`            | exists           |
| `PaymentOutlined`                 | `CreditCardOutlined`       | exists           |
| `Payments`                        | `BanknotesFilled`          | exists           |
| `PaymentsOutlined`                | `BanknotesOutlined`        | exists           |
| `PaymentsRounded`                 | `BanknotesFilled`          | exists           |
| `PeopleAltOutlined`               | `UsersOutlined`            | exists           |
| `PercentRounded`                  | `Percent`                  | exists           |
| `Person`                          | `PersonFilled`             | exists           |
| `PersonOutline`                   | `PersonOutlined`           | exists           |
| `PersonRounded`                   | `PersonFilled`             | exists           |
| `PhoneAndroid`                    | `SmartphoneFilled`         | exists           |
| `PlayArrowOutlined`               | `PlayOutlined`             | exists           |
| `Plumbing`                        | `FaucetFilled`             | exists           |
| `PriceChangeRounded`              | `PriceChangeFilled`        | exists           |
| `QueryStats`                      | `QueryStats`               | exists           |
| `Receipt`                         | `ReceiptFilled`            | exists           |
| `ReceiptLong`                     | `ReceiptLongFilled`        | exists           |
| `ReceiptLongOutlined`             | `ReceiptLongOutlined`      | exists           |
| `ReceiptLongRounded`              | `ReceiptLongFilled`        | exists           |
| `ReceiptOutlined`                 | `ReceiptOutlined`          | exists           |
| `RefreshRounded`                  | `Refresh`                  | exists           |
| `RepeatOutlined`                  | `Repeat`                   | exists           |
| `RepeatRounded`                   | `Repeat`                   | exists           |
| `Restaurant`                      | `RestaurantFilled`         | exists           |
| `Sanitizer`                       | `SanitizerFilled`          | exists           |
| `Savings`                         | `PiggyBankFilled`          | exists           |
| `SavingsOutlined`                 | `PiggyBankOutlined`        | exists           |
| `SavingsRounded`                  | `PiggyBankFilled`          | exists           |
| `School`                          | `SchoolFilled`             | exists           |
| `SearchRounded`                   | `Search`                   | exists           |
| `SelfImprovement`                 | `MeditationFilled`         | exists           |
| `SellOutlined`                    | `TagOutlined`              | exists           |
| `ShieldOutlined`                  | `ShieldOutlined`           | exists           |
| `ShoppingBag`                     | `ShoppingBagFilled`        | exists           |
| `ShoppingCart`                    | `CartFilled`               | exists           |
| `ShowChart`                       | `LineChart`                | exists           |
| `ShowChartOutlined`               | `LineChart`                | exists           |
| `ShowChartRounded`                | `LineChart`                | exists           |
| `SmartToy`                        | `RobotFilled`              | exists           |
| `SouthWestRounded`                | `ArrowDownLeft`            | exists           |
| `Spa`                             | `SpaFilled`                | redrawn in 0.9.0 |
| `SpaceDashboardOutlined`          | `DashboardOutlined`        | exists           |
| `Sports`                          | `WhistleFilled`            | exists           |
| `SportsSoccer`                    | `SportsSoccerFilled`       | redrawn in 0.9.0 |
| `StopOutlined`                    | `StopOutlined`             | exists           |
| `Store`                           | `StorefrontFilled`         | exists           |
| `StorefrontOutlined`              | `StorefrontOutlined`       | exists           |
| `Subscriptions`                   | `SubscriptionsFilled`      | exists           |
| `SubscriptionsOutlined`           | `SubscriptionsOutlined`    | exists           |
| `Subway`                          | `SubwayFilled`             | exists           |
| `SwapHorizOutlined`               | `SwapHoriz`                | exists           |
| `Telegram`                        | `TelegramFilled`           | new in 0.9.0     |
| `TempleHindu`                     | `TempleFilled`             | exists           |
| `Theaters`                        | `MovieFilled`              | exists           |
| `Toll`                            | `CoinsFilled`              | exists           |
| `Train`                           | `TrainFilled`              | exists           |
| `TrendingUp`                      | `TrendingUp`               | exists           |
| `TrendingUpOutlined`              | `TrendingUp`               | exists           |
| `TrendingUpRounded`               | `TrendingUp`               | exists           |
| `TwoWheeler`                      | `MotorcycleFilled`         | exists           |
| `UploadFileOutlined`              | `FileUploadOutlined`       | exists           |
| `VerifiedRounded`                 | `VerifiedFilled`           | exists           |
| `ViewColumnOutlined`              | `ViewColumnOutlined`       | exists           |
| `VolunteerActivism`               | `HandHeartFilled`          | exists           |
| `VolunteerActivismRounded`        | `HandHeartFilled`          | exists           |
| `WaterDrop`                       | `WaterDropFilled`          | exists           |
| `Wifi`                            | `Wifi`                     | exists           |
| `Work`                            | `WorkFilled`               | exists           |
| `WorkHistoryRounded`              | `WorkHistoryFilled`        | exists           |
