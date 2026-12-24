/**
 * Whether the sign-up form is offered. Closed unless the variable is exactly "true".
 * The API decides for itself with its own `REGISTRATION_OPEN`; this only hides the form.
 */
export const REGISTRATION_OPEN =
  process.env.NEXT_PUBLIC_REGISTRATION_OPEN === "true";
