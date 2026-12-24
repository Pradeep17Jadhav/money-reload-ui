import RegisterPage from "./RegisterPage";

const title = "Registration - MoneyReload";
const description =
  "MoneyReload is not taking new accounts. Existing users can sign in.";
const keywords = "moneyreload register";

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

export default RegisterPage;