import LoginPage from "./LoginPage";

const title = "Sign in - MoneyReload";
const description =
  "Sign in to MoneyReload to track your loans, income, expenses and financial goals in one place.";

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

export default LoginPage;