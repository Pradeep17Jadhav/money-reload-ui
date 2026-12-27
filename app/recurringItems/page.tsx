import RecurringItemsRoutePage from "./RecurringItemsRoutePage";

const title = "Recurring items - MoneyReload";
const description = "What you pay again and again, and what was paid or skipped.";

export const metadata = {
  title,
  description,
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    description,
  },
};

export default RecurringItemsRoutePage;
