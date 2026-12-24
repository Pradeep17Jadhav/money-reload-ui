import RegisterPanel from "@/components/RegisterPanel/RegisterPanel";
import RegistrationClosed from "@/components/RegistrationClosed/RegistrationClosed";
import RequireAnonymous from "@/components/RequireAnonymous/RequireAnonymous";
import { REGISTRATION_OPEN } from "@/constants/registration";

const RegisterPage = () => (
  <RequireAnonymous>
    {REGISTRATION_OPEN ? <RegisterPanel /> : <RegistrationClosed />}
  </RequireAnonymous>
);

export default RegisterPage;
