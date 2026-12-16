import React from "react";

import styles from "./Workspace.module.css";

/** Vertical rhythm for the fields of a form dialog. */
const FormStack = ({ children }: { children: React.ReactNode }) => (
  <div className={styles.formStack}>{children}</div>
);

export default FormStack;
