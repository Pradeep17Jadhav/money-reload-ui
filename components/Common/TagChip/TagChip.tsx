"use client";

import { Tooltip } from "uireload";
import { tagLook } from "./tagLook";

import styles from "./TagChip.module.css";

type Props = { tagId: string | null | undefined; subtagId?: string | null };

/** A record's tag and subtag with their icon, as the tag column shows them. */
const TagChip = ({ tagId, subtagId }: Props) => {
  const { icon: Icon, label } = tagLook(tagId, subtagId);

  if (label === null) return <>-</>;

  return (
    <Tooltip label={label}>
      <span className={styles.chip} aria-label={label}>
        <Icon size="1rem" aria-hidden={true} />
        <span>{label}</span>
      </span>
    </Tooltip>
  );
};

export default TagChip;
