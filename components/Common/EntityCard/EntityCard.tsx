import React from "react";
import RecordCard from "@/components/Workspace/RecordCard";

import styles from "@/components/Workspace/Workspace.module.css";

type Props = {
  title: string;
  icon?: React.ReactNode;
  /** Short facts, shown as one dotted line. */
  meta?: React.ReactNode;
  extra?: React.ReactNode;
  /** Used in the action labels: "Edit contact". */
  noun?: string;
  onEdit: () => void;
  onDelete: () => void;
};

/** A named reference record (bank account, contact, merchant) as a workspace card. */
const EntityCard = ({
  title,
  icon,
  meta,
  extra,
  noun = "item",
  onEdit,
  onDelete,
}: Props) => (
  <RecordCard
    testId="entity-card"
    title={title}
    leading={icon ?? <span className={styles.initial}>{title.charAt(0)}</span>}
    noun={noun}
    onEdit={onEdit}
    onDelete={onDelete}
  >
    {meta ? <div className={styles.metaList}>{meta}</div> : null}
    {extra}
  </RecordCard>
);

export default EntityCard;
