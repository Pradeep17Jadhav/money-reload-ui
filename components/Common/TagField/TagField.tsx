"use client";

import { useState } from "react";
import { ActionButton } from "@/components/Elements";
import TagPicker from "@/components/Common/TagPicker/TagPicker";
import { tagLook } from "@/components/Common/TagChip/tagLook";
import { parseTagKey, tagKey } from "@/constants/tags";

import styles from "./TagField.module.css";

type Props = {
  /** "tagId:subtagId", as `tagKey` makes it, or empty. */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  disabled?: boolean;
  /** Offers to take the tag off again. */
  clearable?: boolean;
  error?: string;
  testId?: string;
};

/** The one control for filing something under a tag: a button that opens the tag picker. */
const TagField = ({
  value,
  onChange,
  onBlur,
  label = "Choose a tag",
  disabled,
  clearable,
  error,
  testId,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const chosen = parseTagKey(value);
  const look = tagLook(chosen.tagId, chosen.subtagId);
  const Icon = look.icon;

  return (
    <div className={styles.field}>
      <div className={styles.row}>
        <ActionButton
          variant="outline"
          className={styles.button}
          startIcon={<Icon />}
          disabled={disabled}
          onClick={() => setIsOpen(true)}
          data-testid={testId}
        >
          {look.label ?? label}
        </ActionButton>
        {clearable && value !== "" && (
          <ActionButton className={styles.clear} onClick={() => onChange("")} disabled={disabled}>
            Clear
          </ActionButton>
        )}
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <TagPicker
        open={isOpen}
        onClose={() => {
          setIsOpen(false);
          onBlur?.();
        }}
        value={chosen}
        onChange={({ tagId, subtagId }) => onChange(tagKey(tagId, subtagId))}
      />
    </div>
  );
};

export default TagField;
