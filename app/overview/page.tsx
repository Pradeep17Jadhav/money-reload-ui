import OverviewPage from "@/components/Overview/OverviewPage";

const title = "Overview - MoneyReload";
const description = "Your money at a glance.";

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

export default OverviewPage;