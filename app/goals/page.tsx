import GoalsPage from "./GoalsPage";

const title = "Goals - MoneyReload";
const description = "Set saving goals and track how far along you are.";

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

export default GoalsPage;