import RegisterPage from "./RegisterPage";

const title = "Registration - MoneyReload";
const description =
  "MoneyReload is not taking new accounts. Existing users can sign in.";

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

export default RegisterPage;