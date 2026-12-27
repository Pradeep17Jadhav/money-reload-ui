"use client";

import { Snackbar } from "uireload";
import type { DueSettingsForm } from "@/hooks/Finance/useDueSettings";
import DueSettingsFields from "./DueSettingsFields";

import styles from "./DueDialogs.module.css";

type Props = {
  form: DueSettingsForm;
  isEvent?: boolean;
  disabled?: boolean;
  /** Why the item is not on Tasks yet, if it is not. */
  hint?: string;
  /** The only thing in its dialog, whose title already names it. */
  isAlone?: boolean;
};

/** The Tasks settings as a section at the end of an item's own form. */
const DueSettingsSection = ({ form, isEvent, disabled, hint, isAlone }: Props) => (
  <section className={isAlone ? undefined : styles.section} aria-label="Tasks calendar and alerts">
    {!isAlone && <h3 className={styles.sectionTitle}>Tasks calendar and alerts</h3>}
    {hint && <p className={styles.hint}>{hint}</p>}
    {form.status === "failed" ? (
      <p className={styles.hint} role="alert">
        These settings could not be read. The rest of the form can still be saved.
      </p>
    ) : (
      <DueSettingsFields
        source={form.source}
        value={form.draft}
        onChange={form.setDraft}
        errors={form.errors}
        isEvent={isEvent}
        disabled={disabled || form.status === "loading"}
      />
    )}
  </section>
);

/** Says after closing the form when the alerts would not arrive, or were not saved. */
export const DueSettingsNotice = ({ form }: { form: DueSettingsForm }) => (
  <Snackbar open={form.notice !== null} onClose={form.clearNotice} placement="bottom-center">
    {form.notice ?? ""}
  </Snackbar>
);

export default DueSettingsSection;
