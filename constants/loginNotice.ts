import { PATHS } from "@/constants/path";

/** What the sign-in page says to someone who was sent there by another page. */
const LOGIN_NOTICES = {
  account_created: "Your account is ready. Sign in to finish protecting it.",
  password_changed: "Your password is changed. Sign in with the new one.",
};

type LoginNotice = keyof typeof LOGIN_NOTICES;

const isLoginNotice = (value: string): value is LoginNotice =>
  Object.keys(LOGIN_NOTICES).includes(value);

export const loginPathWith = (notice: LoginNotice): string => `${PATHS.LOGIN}?notice=${notice}`;

/** Only the texts above: an address can be written by anyone. */
export const getLoginNotice = (value: string | null): string | null =>
  value !== null && isLoginNotice(value) ? LOGIN_NOTICES[value] : null;
