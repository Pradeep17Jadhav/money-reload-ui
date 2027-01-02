import ForgotPasswordPage from "./ForgotPasswordPage";

const title = "Forgot password - MoneyReload";
const description =
  "Choose a new password for your MoneyReload account with your passkey or authenticator app.";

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

export default ForgotPasswordPage;
