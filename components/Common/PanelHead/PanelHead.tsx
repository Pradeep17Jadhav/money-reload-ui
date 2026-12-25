"use client";

import type { ReactNode } from "react";
import { SectionHeader } from "uireload";

import styles from "./PanelHead.module.css";

type Props = {
  title: ReactNode;
  as?: "h2" | "h3";
  titleId?: string;
  /** A few quiet words at the end of the line. */
  hint?: ReactNode;
  /** Something other than words at the end of the line, such as tabs. */
  children?: ReactNode;
};

/** The first line of a panel: what it shows, and a note or a control beside it. */
const PanelHead = ({ title, as = "h2", titleId, hint, children }: Props) => (
  <SectionHeader
    actions={hint ? <p className={styles.hint}>{hint}</p> : children}
    className={styles.head}
    classNames={{ actions: styles.actions, title: styles.title }}
    layout="split"
    size="sm"
    title={title}
    titleAs={as}
    titleId={titleId}
  />
);

export default PanelHead;
