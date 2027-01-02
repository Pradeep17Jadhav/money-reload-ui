# Changelog

What changed on the MoneyReload website, newest first. Each push to `main` goes live, so entries are grouped by date.

## 2027-01-02

- Loans shows the list first, with the charts under it. A loan without fixed instalments has its payments in a dialog, like a
  card's bills, where they can be added, edited and deleted.
- Expenses and its totals include the prepayments in a loan's saved calculation, up to this month.
- A scheduled payment of a loan without fixed instalments can be skipped from the payment dialog on Tasks.
- Fixed: opening a loan in the calculator from Loans showed the default figures. The loan's saved calculation is now
  chosen in the list.
- Fixed: 0 was refused as the interest part of a loan payment.
- Fixed: editing a loan asked for a lender that was already chosen, 0 was refused as the undisbursed amount, and the Clear
  button beside a tag was cut off.
- Tags replace categories everywhere: expenses, income, goals, budgets, reminders and Tasks items are filed under a tag and subtag,
  picked from one picker. No screen asks for a category any more.
- Recurring items ask for a due day and an optional start month instead of the next due date. Payment is one choice: same amount,
  changes each time, or no payment. The tag and an "Essential" mark are set on the item, so marking it paid asks for neither.
- Tasks shows the Telegram alerts of a recurring item.
- Expenses lists this month's unpaid recurring items and flexible loan payments, tints them and marks them Pending. The Tag column
  replaces Category, and credit card bill payments show no date.
- Loans without fixed instalments (such as a gold loan): no end date needed, an optional payment schedule, payments with an
  optional interest part, the principal left and the payment history. Payments are recorded from Loans, Expenses or Tasks.
- New MoneyReload icon: a two-tone green M cut out of a rounded tile. It replaces the round MR logo in the header, the sidebar, the
  sign-in pages, the footer, the browser tab and the installed app.
- The large footer (home, calculators, blog and about pages) ends with "More from Pradeep", links to three other projects, and a
  "Built with UIReload" line. The one-line footer of the other pages is unchanged.
- Recurring expenses are no longer made on `/expenses`. Set recurring items up on Recurring items; it lists all of them.
- Marking a recurring item paid on Tasks asks for the payment details (amount, date, how it was paid, account, category) and records
  the payment as an expense. Undo removes both. An item that takes no payment is marked done straight away.
- Recurring items show their payment history: the date paid, the cycle it settles, the amount, how it was paid and from which bank
  or card.
- Recurring items can be set to "Nothing to pay" when they have no amount to record.

## 2027-01-01

- Search: every calculator and public page has its own title (with the site name, at most 60 characters), its own description,
  one canonical address with a trailing slash, and Open Graph and Twitter tags with the share image. The bare address redirects to
  the trailing-slash form. Calculators carry structured data (WebApplication and BreadcrumbList).
- The sitemap and robots.txt are generated from the public pages at build time. Signed-in pages are left out of the sitemap and
  disallowed for crawlers.
- Security headers on every page: no sniffing, no framing, strict referrer, limited permissions, HSTS.
- The certificate of deposit (CD) calculator that the metadata mentioned does not exist; the copy now names FD and RD.

## 2026-12-30

- Stocks: each holding has a six month price trend line in the table, and its own page has a price history chart (6 months to 5 years)
  with your average price.
- After a password, the second step opens on the authenticator code field. A passkey or a recovery code is one button away, and no passkey prompt opens by itself. The "your password is right" line is gone.
- "Sign in with a passkey" on the sign-in page: your fingerprint, face or screen lock signs you in, with nothing to type.
- Signing in with a password also asks for a code from an authenticator app such as Google Authenticator, or for a recovery code. An
  account without a passkey or an app sets one up at the next sign-in and gets eight recovery codes, each good for one use. Signing up
  does the same. Devices that are signed in stay signed in.
- Changing the password takes a passkey, or the current password and a code.
- New page for a forgotten password: a passkey, or an authenticator code and a recovery code together, set a new one, and every device
  is signed out.
- Profile has a Sign-in security section: see the passkeys and the authenticator app and when each was last used, add, replace or
  remove one, and make new recovery codes.
- The privacy policy says what is stored for a passkey and for an authenticator app.
- New page: Salary (`/salary`). A salary is kept for each employer and financial year, from 1 April. It holds the parts of the pay
  (basic, DA, HRA, allowances, or a name of your own), your PF, voluntary PF and other deductions.
- A salary can change on any day, as often as needed. Each change starts from the pay in force, and a month can be picked from the
  month table to change the salary from it. A month with a change in it is paid by days.
- Any number of bonuses can be added to a salary. "Start 2027-28" begins the next year on the pay this one ended with.
- Income tax calculator: a saved salary can be imported. It fills in the salary and bonuses of the year and shows the take-home
  after PF, other deductions and tax, and how much of the tax is not deducted yet.
- Income tax calculator: changing the year taxes the income again with that year's slabs, and a saved calculation is taxed with the
  slabs of its own year. Before, the figures of the year shown earlier stayed until the income changed.
- New page: Provident Fund (`/provident-fund`). It works out the PF from the saved salaries, with the employee, employer and pension
  parts, interest, a table by year and month, and the balance expected on 31 March. A passbook balance of any day can be added, and
  the account goes on from it.
- New page: Gold (`/gold`) for coins, bars, ornaments, digital gold and gold bonds. Ornaments have a making charge (8% unless
  changed) and a hallmark or KDM purity. The rate is the world price in rupees with import duty; GST is shown beside it. You can
  set your own rate or duty.
- Investments and Overview include the provident fund and gold. The total on Investments now also counts stocks and mutual funds.
- EPF calculator: the wage limit for the pension part is ₹25,000 a month, as it is since 17 September 2026. It was ₹15,000.
- New page: Budgets (`/budgets`). Set a monthly limit for each category, or one for everything, and see what is left, a day at a
  time. It can be filled in from your average of the last three months. A budget holds until you change it, and earlier months keep theirs.
- New page: Net Worth (`/net-worth`). It adds up your investments, PF and gold, takes off your loans and card bills, and lets you add what
  no other page keeps: a bank balance, property, a vehicle, money lent or borrowed. Each month's figure is kept for a chart.
- Overview has panels for the budget and the net worth, and the loans panel says how much is still owed.
- Pages that need the same data at the same moment ask for it once, so the Overview makes fewer requests.
- On the narrowest phones, a long amount in the green panel stays on one line.
- Investments: a list of checkboxes picks which kinds count, so the page can be seen without gold, for example. The totals, charts and
  cards follow it, and the browser remembers it. New charts: worth over time (in total or by kind), where the money is, and what was
  put in next to what it is worth.
- Gold: charts of the price of a gram for each purity you own, what each item was worth since you bought it, and what you paid next to
  its worth now. Older prices use the import duty of their day.
- Stocks and Mutual Funds show their worth over time, and fixed and recurring deposits their growth to maturity.
- Long forms open in a wide dialog with two columns (three for a salary), so they show without a scrollbar on a laptop: salary,
  loans, income, expenses, goals, deposits, cards, card bills, gold, PF balance, budgets, tasks, recurring items and subscriptions.
  Phones keep one column.

## 2026-12-29

- Calculators: an amount typed above a field's maximum now stops at that maximum. Before, the calculators accepted up to a hundred times the maximum.
- Credit card payoff: a payment too small to clear the balance within 50 years now says so. Before, it said the payment did not cover the interest, which was wrong when it did.
- Loan eligibility has a chart of how much you could borrow over 5 to 30 years, at the same EMI budget and rate.
- Prepay or invest has a chart of net worth by year for each path: what it holds, less the loan still owed. Its last point is the comparison shown above.
- Loan calculators in Chinese yuan and Hong Kong dollars: the amount slider now moves through the right amounts. Before, the yuan slider used the inverse steps, and the Hong Kong slider jumped by about ₹2 crore after ₹1 crore.
- Income tax calculator: the surcharge on income above ₹50 lakh is now charged, which it was not before. The new regime's surcharge is capped at 25%, and just above each threshold it is limited to the income that crossed it. Cess is charged on the tax plus the surcharge.
- Income tax calculator: the budget for FY 2026-27 (AY 2027-28) is the default. Its slabs are the same as FY 2025-26, which stays available for calculations saved against it.
- Income tax calculator: each tax band now holds the full rupees it is written for. Before, one rupee at each band edge was taxed at the next band's rate, which moved the bill by a few paise.
- SIP calculator: with the annual step-up on, "Total Investment", the profit and the times-multiplied figure now count the rising instalments. Before, they counted the first instalment for every month, which overstated the profit.
- Rent vs buy says in which year buying first comes out ahead, or that it does not within the period.
- The gratuity calculator has a chart of the gratuity for 5 to 30 years of service, at the same salary and rule.
- The retirement calculator has a chart of your savings and new SIPs, year by year, against the corpus you need. Its last point is the corpus the calculator quotes.
- Loans (`/loans`) has an overview above the list: the balance still owed month by month, principal against interest, and the EMI of each loan, drawn from the saved calculations and the records on the page.
- Each loan lists its changes from the original terms: rate changes, EMI changes, prepayments and any extra disbursement, with what they do to the interest and the last instalment. A loan with no change says so.
- A loan can be opened in the loan calculator from the Loans list ("Open in calculator"). The calculator fills in the loan's terms, and an imported loan's rate changes, prepayments and EMI changes too. Opening a loan changes nothing on it.
- Each loan on the Loans page has an "Amortisation PDF" button. The PDF follows the loan's rate changes, prepayments and EMI changes, and lists them under the loan's details.
- The loan calculator's tenure choices are 3, 5, 10, 15, 20, 25 and 30 years; the 0-year choice that crashed the page is gone. The rate choices start at 5%, with a 5% shortcut added.
- Editing a month's EMI or rate to the value already in force removes that change, so a month that only repeats the month before is not kept. Prepayments and additional disbursements are one-off and are always kept.
- On a wide screen, the loan over time chart in the loan calculator stays at the top while the summary beside it is on screen.
- A credit card bill of zero is marked as paid automatically, when it is added or edited. Nothing else is asked for, and it has no payment source.
- Changing a zero bill to an amount above zero marks it as not paid again, and its payment details are cleared.

## 2026-12-28

- Each mutual fund's page has a NAV history chart, with 30D, 6M, 1Y and All ranges. Days with no NAV are left out of the line. A fund with a single stored NAV shows its latest NAV instead of a chart.
- Stock and fund prices are no longer refreshed automatically while the page is open. Pages show the last saved price with the time it was fetched.
- A "Refresh prices" button appears on the stocks and mutual funds pages, and on each stock and fund page, only when the server allows a new fetch (at most once an hour, and not for a price fetched after the market closes until the next market open). When the wait is not over, the page says from when prices can be refreshed, and the button appears on its own once that time passes.
- Overview and Investments read the saved prices and have no refresh button; refresh them from the stocks or funds page.

## 2026-12-27

- Overview (`/overview`) is a page of its own: this month's balance, tasks, six months of income and expenses, spending by category,
  investments, cards, loans, goals and recurring items, with charts. Profile (`/profile`) holds the account only.
- Dues is now called Tasks, at `/tasks`. The old address `/dues` is gone.
- Recurring items: the page lists and sets up the items and shows what was paid and skipped. Marking one as paid is done on Tasks.
- On a phone, going back closes the open dialog first, on Android, on iOS and in the browser, instead of leaving the page.
- Every add, edit, import and details dialog has the look of the recurring one: a preview on top that fills in as you type,
  short fields two to a row on a phone, and the fields few people use behind one line.
- Adding a subscription uses the form of recurring items, with the known services to pick from and a bill date of its own.
- Bank accounts, contacts and merchants: a failed save is shown in the dialog, not on the page behind it.
- Recurring items look like Dues: the totals on top, the list in a sheet by what is due first, and the same rows and dialogs.
  What is overdue shows as overdue here too, and an item can be skipped.
- Adding or editing a recurring item takes one step, with a preview, common items to pick from, and any next due date.
- A recurring item can have a bill date of its own, such as a postpaid bill made on the 3rd and due on the 10th. Dues shows both.
- Recurring items can be paused, resumed and stopped from their dialog. What fell due during a pause is not overdue afterwards.
- "Mark paid" on Recurring items works again.
- Recurring items: the "Recurring Dues" page is gone. Its link in the menu is removed, and the Dues page links to the items.
- Recurring items on a phone: the status tabs and the list sit in a sheet, with rows like the Dues list.
- Recurring items open in a dialog, like Dues and Expenses, both to view and to add or edit an item. The old
  `/recurring/...` and `/recurringItems/new` pages are removed; "New recurring" opens the dialog on `/recurringItems`.
- Credit cards: a "UPI enabled" switch when adding or editing a credit card. When a UPI payment is chosen in an expense, the
  account list shows the UPI-enabled cards beside the bank accounts; a payment made on a card counts toward that card's bill for its payment date.
- Add expense: the category dropdown shows each category's icon.
- Dues page: when the list is swiped up over the calendar on a phone, its top corners are square. The calendar keeps them.
- On a phone, swiping down the "All pages" drawer from its header or its list closes it.
- Dues page: on a bill generation day, the reminder's main button and its row button are "Add bill", not a tick.
- Investments: new icon in the navigation. On a phone, "By type" shows each type as a smaller card, two to a row, without the bar,
  with one figure to a line. Each type has its icon, as on the other pages.
- Overview: on a phone, the "Jump to" links are smaller and four fit in a row.
- Expenses page: on a phone the title is hidden, and the filters, month selector and list sit in a sheet under the summary
  that a swipe up lifts over the page, as on the Dues page.
- Colour scheme: choose System default, Light or Dark from the navbar button or under Profile > Appearance. Signed-in users' choice is saved to
  their account and applied on every refresh; guests keep it in this browser.
- A signed-in visitor no longer waits for the session check: a refresh or a new window opens the page at once with what
  was last loaded (kept in the browser for a day, until sign-out) and confirms the login in the background.
- An expired access token is renewed at once, without first asking the server about it.
- Loading screens appear only when a page takes longer than a moment.
- Dues page: one calendar with the bill date and due date of every credit card, subscriptions, recurring items, loan EMIs,
  SIPs, RDs and recurring expenses, each with a tick to mark it paid or done and an undo.
- Add your own bills, events and tasks to it, with a category, colour and repeat.
- Up to 5 Telegram alerts on every item, each some hours, days or weeks before it is due.
- Colour and alerts, and a category for EMIs, SIPs and deposits, can be set where the item is edited: loans, RDs and FDs,
  mutual funds, subscriptions, recurring items and recurring expenses. Alerts replace the single due reminder.
- The currency can be chosen on the profile page. The top bar shows it on desktops only; visitors who are not signed in find
  it in the menu.
- On a phone, a swipe up lifts the list on Dues over the calendar to fill the screen, and a swipe down brings the calendar back.
- Dues has no heading any more, and its calendar on a phone is one solid colour. Pressing the chosen day again brings back
  the full list.
- On a phone, fixed deposits, recurring deposits and expenses are listed like Dues. A row opens the details, with Edit and Delete.
- A card's bill date that has passed says "Bill generated".
- Recurring items can be edited.
- The weekday of a weekly subscription is the day it is due. It was a day early.
- Dues is in the sidebar and the search as well as the phone tab bar.

## 2026-12-26

- "Total paid" on recurring deposits, SIPs, EPF and NPS counts only the instalments due up to today, not the
  whole term.
- Fixed and recurring deposit cards are more compact on phones.
- Text and spacing are about an eighth smaller on phones. Typed text in fields stays at 16px.
- Expenses are listed by transaction date, newest first.
- "Bank app" is a payment mode again.
- The expense form no longer asks for merchant, destination, reference or reason, and its two checkboxes read
  "Essential" and "Recurring" on one line.

## 2026-12-25

### Added

- Payments from a bank account take an optional account, and UPI payments an optional app. A debit card expense asks too.
- Credit card expenses show under the bill of their billing cycle. What a bill holds beyond them appears as
  "Unregistered expenses" and counts in the month of the statement, so card spending is counted once.
- Credit cards: a "Bills" button opens the card's bills. Add each month's amount and record a minimum, full bill or total
  outstanding payment; what was paid appears in the expenses.
- Card faces use the accent colour of the bank's logo, from `constants/popularBanks.ts`.
- Logins last 30 days from the last visit, through page refreshes and browser restarts.
- Signed-in visitors go to their dashboard instead of the home page, and unknown addresses get a 404 page.
- Pages show what they last loaded while fresh data arrives. This saved data belongs to one user and is emptied on sign-out.
- On a phone the site behaves more like an app: a floating add button, a back button that closes dialogs and menus, and
  icons for the home screen.
- Loan calculator: the summary leads with the latest EMI, shows the original one struck through beside it, and lists what
  your changes did to the loan.
- Holdings import accepts a dropped file.

### Changed

- Moved to uireload 0.10.0. Its charts replace Recharts in the calculators, the portfolio and the stocks page: a legend can
  hide a series, and the arrow keys and screen readers can read the values. Controls are larger on touch screens.
- Layouts for phones and tablets on every route. Dialogs fill the screen on a phone, with closer fields and their buttons
  at the bottom.
- The footer comes in a full and a one-line version, and is left out where it does not help. Its links name more calculators.
- The top bars no longer stick on a phone.
- Calculator tiles all use icons from the catalogue; the old pictures are gone.
- More screens use uireload components: the account menu, page and section headers, footer, totals, step form, tag picker,
  allocation bars and the home page. See `docs/uireload-migration.md`.
- Home page: the calculator count comes from the catalogue, and the text matches what the app does today.
- Sign-up is closed unless `NEXT_PUBLIC_REGISTRATION_OPEN` is `true`, and the legal pages are rewritten.

### Fixed

- Date and month fields line up with the fields beside them: their label sits on the edge of the box, as on the others.
- Dashboard: "Total expenses" includes loan instalments, as on the expenses page, and "Current balance" is no longer too high.
- Loan calculator: the reset button when editing a month, and a "Loan Details" section that outgrew its container.
- Long blog titles no longer run over the date and the description.
- Sign-in page: the button's hidden loading layer covered the whole page, flickered, and blocked taps on a phone.

### Removed

- AdSense and the Disqus comments.

## 2026-12-24

- Moved to uireload 0.9.0 and removed MUI. The app frame uses uireload's side and bottom navigation.
- Fixed the lint command and the loading of payee lists.

## 2026-12-19

- Stocks: holdings with purchase lots, splits, sales, dividends, returns, a watchlist, import and CSV export.
- Mutual funds: lump sums and SIPs, details and import.
- Portfolio: allocation, growth against NIFTY 50 and capital gains.

## 2026-12-16

- New design for the whole site, with a command palette and a signed-in app frame.
- 17 new calculators, a shared calculator engine and a menu by category.

## 2026-12-15

- Corrected sign-out and token refresh, calculator maths, and expense and loan totals.

Older changes are in the git history.
