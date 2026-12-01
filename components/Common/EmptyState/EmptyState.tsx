import React from "react";

import styles from "./EmptyState.module.css";

type Props = {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
};

const EmptyState = ({ icon, title, description, action }: Props) => (
  <div className={styles.root}>
    {icon && <div className={styles.icon}>{icon}</div>}
    <div className={styles.title}>{title}</div>
    {description && <p>{description}</p>}
    {action}
  </div>
);

export default EmptyState;
