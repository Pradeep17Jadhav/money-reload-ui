import OverviewPage from "@/components/Overview/OverviewPage";

const title = "Overview - MoneyReload";
const description = "Your money at a glance.";
const keywords = "moneyreload overview, money at a glance";

export const metadata = {
  title,
  description,
  keywords,
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    description,
    keywords,
  },
};

export default OverviewPage;