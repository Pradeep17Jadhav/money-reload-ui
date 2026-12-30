"use client";

import { OneTimeCodeField } from "uireload";
import type { OneTimeCodeFieldProps } from "uireload";

type Props = Omit<OneTimeCodeFieldProps, "groups" | "invalid" | "length" | "size"> & {
  error?: boolean;
};

/** The six digits of an authenticator app, in the two groups the apps show them in. */
const CodeField = ({ error = false, ...props }: Props) => (
  <OneTimeCodeField fullWidth {...props} groups={[3, 3]} invalid={error} length={6} size="md" />
);

export default CodeField;
