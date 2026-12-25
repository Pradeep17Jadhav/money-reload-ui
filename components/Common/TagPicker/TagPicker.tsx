"use client";

import React, { useMemo, useState } from "react";
import { ToggleButton } from "uireload";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import { TAG_CATALOG } from "@/types/contracts/tagCatalog.generated";
import { TAG_ICON_COMPONENTS } from "@/constants/tagIcons";
import { findTag, findSubtag } from "@/constants/tags";
import type { TagId, SubtagId } from "@/types/contracts/tagCatalog.generated";

import styles from "./TagPicker.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  value?: { tagId: TagId | null; subtagId: SubtagId | null };
  onChange: (value: { tagId: TagId; subtagId: SubtagId }) => void;
};

const TagPicker = ({ open, onClose, value, onChange }: Props) => {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term === "") return TAG_CATALOG;
    return TAG_CATALOG.filter(
      (tag) =>
        tag.label.toLowerCase().includes(term) ||
        tag.subtags.some((subtag) => subtag.label.toLowerCase().includes(term))
    );
  }, [query]);

  const handleSelect = (tagId: TagId, subtagId: SubtagId) => {
    onChange({ tagId, subtagId });
    onClose();
  };

  return (
    <AppDialog open={open} onClose={() => onClose()} size="sm">
      <DialogTitle>Select a tag</DialogTitle>
      <DialogContent>
        <TextField
          className={styles.search}
          fullWidth
          placeholder="Search tags"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className={styles.categories}>
          {filtered.map((tag) => {
            const Icon = TAG_ICON_COMPONENTS[tag.icon];
            return (
              <div key={tag.id}>
                <div className={styles.categoryTitle}>
                  {Icon && <Icon size="1.25rem" style={{ verticalAlign: "middle", marginRight: 6 }} />}
                  {tag.label}
                </div>
                <div className={styles.subtags}>
                  {tag.subtags.map((subtag) => {
                    const SubIcon = TAG_ICON_COMPONENTS[subtag.icon];
                    const selected =
                      value?.tagId === tag.id && value?.subtagId === subtag.id;
                    return (
                      <ToggleButton
                        key={subtag.id}
                        onClick={() => handleSelect(tag.id, subtag.id)}
                        pressed={selected}
                        shape="pill"
                        size="sm"
                        startIcon={SubIcon && <SubIcon />}
                        variant="outline"
                      >
                        {subtag.label}
                      </ToggleButton>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton onClick={onClose}>Close</ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default TagPicker;
export { findTag, findSubtag };
