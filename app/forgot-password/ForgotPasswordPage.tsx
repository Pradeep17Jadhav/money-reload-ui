import ForgotPasswordPanel from "@/components/ForgotPassword/ForgotPasswordPanel";
import RequireAnonymous from "@/components/RequireAnonymous/RequireAnonymous";

const ForgotPasswordPage = () => (
  <RequireAnonymous>
    <ForgotPasswordPanel />
  </RequireAnonymous>
);

export default ForgotPasswordPage;
