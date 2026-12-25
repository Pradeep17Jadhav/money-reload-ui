import NotFoundView from "@/components/NotFound/NotFoundView";

export const metadata = {
  title: "Page not found | MoneyReload",
  robots: { index: false, follow: false },
};

const NotFound = () => <NotFoundView />;

export default NotFound;
