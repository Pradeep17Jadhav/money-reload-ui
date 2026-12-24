# From MUI to uireload

Status on 24 December 2026, with `uireload` 0.9.0. MUI and emotion are gone. The look, the theme and the behaviour stay
MoneyReload's own. Where uireload has a fitting component it is used, also when it looks a little different.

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
| `NavList`: the sidebar, the "More" sheet and the menu of the app bar | `SideNav`, with its groups, tooltips and collapse button |
| Tabs of `MobileTabBar` | `BottomNav`; "More" is no longer coloured while you are on a page that has no tab |
| Date pickers | `DateField`, which hands on a typed date that is not valid, so that forms refuse it |
| Statement month of `CardBillDialog` | `MonthField` |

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
| `AppShell` | uireload's `AppShell` would replace the frame that also holds the footer, the ink colours and the 1024px breakpoint, and add nothing |
| `AppTopbar`, `AppBar`, `ToolsMenu` | search, currency and account beside a wide calculators menu; `Navbar` has no place for that menu |
| `EntityCard`, `PortfolioHero`, `StepShell` | layout and brand look, with hardly any logic to hand over |
| Slider and field of the calculators | the slider moves on a curved scale, which uireload's `PresetSlider` does not have |
| Advance / decline bar | the unchanged share is left empty on purpose |
| `BankLogo`, charts | images and recharts |
| Theme | the app follows the system setting through its own tokens, so `ThemeSwitch` and `useColorScheme` have nothing to do |
| Search delay in `SchemePicker` and `SymbolPicker` | it also cancels a request that is out of date, so `useDebouncedValue` would only replace half |
| `localCache`, currency and sign-in storage | values expire, or are stored as plain text that `useStoredState` cannot read |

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

## Icons

Every icon was replaced, as below.

| MUI icon | uireload icon |
| --- | --- |
| `AccessTime` | `ClockFilled` |
| `AccountBalance` | `BankFilled` |
| `AccountBalanceOutlined` | `BankOutlined` |
| `AccountBalanceRounded` | `BankFilled` |
| `AccountBalanceWallet` | `WalletFilled` |
| `AccountBalanceWalletOutlined` | `WalletOutlined` |
| `AccountCircleOutlined` | `AccountCircleOutlined` |
| `Add` | `Add` |
| `AddRounded` | `Add` |
| `AddShoppingCartOutlined` | `CartAddOutlined` |
| `AirlineSeatReclineNormal` | `SeatFilled` |
| `Apartment` | `ApartmentFilled` |
| `ApartmentRounded` | `ApartmentFilled` |
| `Apple` | `AppleFilled` |
| `Apps` | `AppsFilled` |
| `AppsRounded` | `AppsFilled` |
| `ArrowBackRounded` | `ArrowLeft` |
| `ArrowDownwardRounded` | `ArrowDown` |
| `ArrowForwardRounded` | `ArrowRight` |
| `ArrowOutwardRounded` | `ArrowUpRight` |
| `ArticleOutlined` | `ArticleOutlined` |
| `AutoAwesome` | `AISparkleFilled` |
| `AutoGraphRounded` | `AutoGraph` |
| `AutorenewOutlined` | `Sync` |
| `AutorenewRounded` | `Sync` |
| `BadgeRounded` | `IdCardFilled` |
| `BeachAccessRounded` | `UmbrellaFilled` |
| `Biotech` | `MicroscopeFilled` |
| `Bolt` | `BoltFilled` |
| `BookmarkAddOutlined` | `BookmarkAddOutlined` |
| `BugReport` | `BugFilled` |
| `Build` | `BuildFilled` |
| `Business` | `BusinessFilled` |
| `Cake` | `CakeFilled` |
| `CalculateRounded` | `CalculatorFilled` |
| `CalendarToday` | `CalendarTodayFilled` |
| `CallSplitOutlined` | `Split` |
| `CandlestickChartOutlined` | `CandlestickChartOutlined` |
| `Celebration` | `CelebrateFilled` |
| `Chair` | `ChairFilled` |
| `CheckCircleRounded` | `CheckCircleFilled` |
| `Checkroom` | `Hanger` |
| `ChevronRightRounded` | `ChevronRight` |
| `ChildCare` | `BabyFilled` |
| `CloseRounded` | `Close` |
| `CompareArrowsRounded` | `CompareArrows` |
| `Computer` | `ComputerFilled` |
| `Construction` | `ConstructionFilled` |
| `ContentCut` | `CutFilled` |
| `Cookie` | `CookieFilled` |
| `CreditCard` | `CreditCardFilled` |
| `CreditCardOutlined` | `CreditCardOutlined` |
| `CreditCardRounded` | `CreditCardFilled` |
| `CurrencyBitcoin` | `CurrencyBitcoin` |
| `CurrencyRupee` | `CurrencyRupee` |
| `DeleteOutline` | `DeleteOutlined` |
| `DeleteOutlineOutlined` | `DeleteOutlined` |
| `DeleteOutlineRounded` | `DeleteOutlined` |
| `DeliveryDining` | `DeliveryFilled` |
| `DescriptionOutlined` | `FileTextOutlined` |
| `Devices` | `DevicesFilled` |
| `Diamond` | `DiamondFilled` |
| `DirectionsBus` | `BusFilled` |
| `DirectionsCar` | `CarFilled` |
| `DirectionsWalk` | `WalkFilled` |
| `DonutSmallOutlined` | `DonutChart` |
| `Edit` | `EditFilled` |
| `EditNoteRounded` | `EditNoteFilled` |
| `EditOutlined` | `EditOutlined` |
| `Egg` | `EggFilled` |
| `ElderlyRounded` | `ElderlyFilled` |
| `ErrorOutlineRounded` | `ErrorOutlined` |
| `Event` | `EventFilled` |
| `EventRepeatOutlined` | `EventRepeatOutlined` |
| `EventRepeatRounded` | `EventRepeatFilled` |
| `ExpandMore` | `ChevronDown` |
| `FamilyRestroom` | `FamilyFilled` |
| `FileDownloadOutlined` | `Download` |
| `FilterList` | `FilterList` |
| `FitnessCenter` | `DumbbellFilled` |
| `FlagOutlined` | `FlagOutlined` |
| `FlagRounded` | `FlagFilled` |
| `Flight` | `FlightFilled` |
| `FreeBreakfast` | `BreadFilled` |
| `Gavel` | `GavelFilled` |
| `GavelOutlined` | `GavelOutlined` |
| `GridViewRounded` | `GridViewFilled` |
| `Groups` | `GroupsFilled` |
| `Hiking` | `HikingFilled` |
| `Home` | `HomeFilled` |
| `HomeWorkRounded` | `HomeWorkFilled` |
| `Hotel` | `HotelFilled` |
| `House` | `CottageFilled` |
| `InboxOutlined` | `InboxOutlined` |
| `InfoOutlined` | `InfoOutlined` |
| `InsightsOutlined` | `InsightsOutlined` |
| `KeyRounded` | `KeyFilled` |
| `KeyboardArrowDown` | `ChevronDown` |
| `KeyboardArrowUp` | `ChevronUp` |
| `KeyboardDoubleArrowLeftRounded` | `ChevronsLeft` |
| `KeyboardDoubleArrowRightRounded` | `ChevronsRight` |
| `Kitchen` | `FridgeFilled` |
| `Laptop` | `LaptopFilled` |
| `LiveTv` | `TvFilled` |
| `LocalBar` | `CocktailFilled` |
| `LocalCafe` | `CoffeeFilled` |
| `LocalDining` | `RestaurantFilled` |
| `LocalDrink` | `DrinkFilled` |
| `LocalFlorist` | `FlowerFilled` |
| `LocalGasStation` | `FuelFilled` |
| `LocalHospital` | `HospitalFilled` |
| `LocalLaundryService` | `LaundryFilled` |
| `LocalShipping` | `TruckFilled` |
| `LocalTaxi` | `TaxiFilled` |
| `LockClockRounded` | `LockClockFilled` |
| `Logout` | `Logout` |
| `LogoutRounded` | `Logout` |
| `LunchDining` | `BurgerFilled` |
| `MedicalServices` | `MedicalKitFilled` |
| `Medication` | `PillFilled` |
| `MenuBook` | `BookOpenFilled` |
| `MenuRounded` | `Menu` |
| `MonetizationOn` | `CoinFilled` |
| `MoreHoriz` | `MoreHoriz` |
| `Movie` | `MovieFilled` |
| `NorthEastRounded` | `ArrowUpRight` |
| `Paid` | `CoinFilled` |
| `Palette` | `PaletteFilled` |
| `PauseOutlined` | `PauseOutlined` |
| `PaymentOutlined` | `CreditCardOutlined` |
| `Payments` | `BanknotesFilled` |
| `PaymentsOutlined` | `BanknotesOutlined` |
| `PaymentsRounded` | `BanknotesFilled` |
| `PeopleAltOutlined` | `UsersOutlined` |
| `PercentRounded` | `Percent` |
| `Person` | `PersonFilled` |
| `PersonOutline` | `PersonOutlined` |
| `PersonRounded` | `PersonFilled` |
| `PhoneAndroid` | `SmartphoneFilled` |
| `PlayArrowOutlined` | `PlayOutlined` |
| `Plumbing` | `FaucetFilled` |
| `PriceChangeRounded` | `PriceChangeFilled` |
| `QueryStats` | `QueryStats` |
| `Receipt` | `ReceiptFilled` |
| `ReceiptLong` | `ReceiptLongFilled` |
| `ReceiptLongOutlined` | `ReceiptLongOutlined` |
| `ReceiptLongRounded` | `ReceiptLongFilled` |
| `ReceiptOutlined` | `ReceiptOutlined` |
| `RefreshRounded` | `Refresh` |
| `RepeatOutlined` | `Repeat` |
| `RepeatRounded` | `Repeat` |
| `Restaurant` | `RestaurantFilled` |
| `Sanitizer` | `SanitizerFilled` |
| `Savings` | `PiggyBankFilled` |
| `SavingsOutlined` | `PiggyBankOutlined` |
| `SavingsRounded` | `PiggyBankFilled` |
| `School` | `SchoolFilled` |
| `SearchRounded` | `Search` |
| `SelfImprovement` | `MeditationFilled` |
| `SellOutlined` | `TagOutlined` |
| `ShieldOutlined` | `ShieldOutlined` |
| `ShoppingBag` | `ShoppingBagFilled` |
| `ShoppingCart` | `CartFilled` |
| `ShowChart` | `LineChart` |
| `ShowChartOutlined` | `LineChart` |
| `ShowChartRounded` | `LineChart` |
| `SmartToy` | `RobotFilled` |
| `SouthWestRounded` | `ArrowDownLeft` |
| `Spa` | `SpaFilled` |
| `SpaceDashboardOutlined` | `DashboardOutlined` |
| `Sports` | `WhistleFilled` |
| `SportsSoccer` | `SportsSoccerFilled` |
| `StopOutlined` | `StopOutlined` |
| `Store` | `StorefrontFilled` |
| `StorefrontOutlined` | `StorefrontOutlined` |
| `Subscriptions` | `SubscriptionsFilled` |
| `SubscriptionsOutlined` | `SubscriptionsOutlined` |
| `Subway` | `SubwayFilled` |
| `SwapHorizOutlined` | `SwapHoriz` |
| `Telegram` | `TelegramFilled` |
| `TempleHindu` | `TempleFilled` |
| `Theaters` | `MovieFilled` |
| `Toll` | `CoinsFilled` |
| `Train` | `TrainFilled` |
| `TrendingUp` | `TrendingUp` |
| `TrendingUpOutlined` | `TrendingUp` |
| `TrendingUpRounded` | `TrendingUp` |
| `TwoWheeler` | `MotorcycleFilled` |
| `UploadFileOutlined` | `FileUploadOutlined` |
| `VerifiedRounded` | `VerifiedFilled` |
| `ViewColumnOutlined` | `ViewColumnOutlined` |
| `VolunteerActivism` | `HandHeartFilled` |
| `VolunteerActivismRounded` | `HandHeartFilled` |
| `WaterDrop` | `WaterDropFilled` |
| `Wifi` | `Wifi` |
| `Work` | `WorkFilled` |
| `WorkHistoryRounded` | `WorkHistoryFilled` |
