"use client";

import type { ReactNode } from "react";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import type { DialogPreviewProps } from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import { FieldGroup } from "@/components/Records/Field/Field";
import type { RecordsScreen } from "@/hooks/Finance/useRecordsScreen";

import styles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props<TItem> = {
  screen: RecordsScreen<TItem>;
  preview?: DialogPreviewProps;
  /** The record's Tasks settings, which close the form with the fields few people fill in. */
  extra?: ReactNode;
  /** What `extra` holds, in the words of the "more options" line. */
  extraLabels?: string[];
  hasExtraError?: boolean;
};

/** "purpose", "notes" and "alerts" → "Purpose, notes and alerts". A long list ends in "more". */
const joinLabels = (all: string[]): string => {
  const labels = all.length > 4 ? [...all.slice(0, 2), "more"] : all;
  const text =
    labels.length > 1 ? `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}` : labels.join("");

  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** The form of a record: what it is about, the fields that matter, and the rest behind one line. */
const RecordForm = <TItem,>({
  screen,
  preview,
  extra,
  extraLabels = [],
  hasExtraError = false,
}: Props<TItem>) => {
  const { visibleFields, values, errors, handleChange, handleBlur } = screen;
  const extraFields = visibleFields.filter((field) => field.isExtra);
  const shared = { values, errors, onChange: handleChange, onBlur: handleBlur };
  const labels = [...extraFields.map((field) => field.label), ...(extra ? extraLabels : [])];

  return (
    <form
      id="record-form"
      className={styles.columns}
      onSubmit={(event) => {
        event.preventDefault();
        void screen.submit();
      }}
    >
      {preview && <DialogPreview {...preview} testId="record-preview" />}
      <FieldGroup
        isInColumns
        fields={visibleFields.filter((field) => !field.isExtra)}
        {...shared}
      />
      {labels.length > 0 && (
        <MoreOptions
          label={joinLabels(labels)}
          hasError={hasExtraError || extraFields.some((field) => errors[field.name])}
        >
          {extraFields.length > 0 && (
            <FieldGroup isInColumns={!extra} fields={extraFields} {...shared} />
          )}
          {extra && <div>{extra}</div>}
        </MoreOptions>
      )}
    </form>
  );
};

export default RecordForm;
