import ForgotPasswordPage from "./ForgotPasswordPage";

const title = "Forgot password - MoneyReload";
const description =
  "Choose a new password for your MoneyReload account with your passkey or authenticator app.";
const keywords = "moneyreload forgot password, reset password";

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

export default ForgotPasswordPage;
