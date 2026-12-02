import React from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import styles from "./EntityCard.module.css";

type Props = {
  title: string;
  icon?: React.ReactNode;
  meta?: React.ReactNode;
  extra?: React.ReactNode;
  onEdit: () => void;
  onDelete: () => void;
};

const EntityCard = ({ title, icon, meta, extra, onEdit, onDelete }: Props) => (
  <div className={styles.card} data-testid="entity-card">
    <div className={styles.body}>
      {icon ?? (
        <span className={styles.iconWrap}>{title.charAt(0)}</span>
      )}
      <div className={styles.info}>
        <div className={styles.title}>{title}</div>
        {meta && <div className={styles.meta}>{meta}</div>}
        {extra}
      </div>
    </div>
    <div className={styles.actions}>
      <button onClick={onEdit} aria-label="Edit" className={styles.iconBtn}>
        <EditIcon fontSize="small" />
      </button>
      <button onClick={onDelete} aria-label="Delete" className={`${styles.iconBtn} ${styles.deleteBtn}`}>
        <DeleteIcon fontSize="small" />
      </button>
    </div>
  </div>
);

export default EntityCard;
