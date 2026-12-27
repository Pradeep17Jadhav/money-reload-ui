"use client";

import { useEffect, useState } from "react";
import { ActionButton, DialogActions, DialogContent, DialogTitle } from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import type { DueSettingsForm } from "@/hooks/Finance/useDueSettings";
import DueSettingsSection from "./DueSettingsSection";

type Props = {
  title: string;
  form: DueSettingsForm;
  sourceId: string;
  onClose: () => void;
};

/** The Tasks settings by themselves, for an item that has no form to put them in. */
const DueSettingsDialog = ({ title, form, sourceId, onClose }: Props) => {
  const [isSaving, setIsSaving] = useState(false);
  const { open, status } = form;

  useEffect(() => {
    void open(sourceId);
  }, [open, sourceId]);

  const save = async () => {
    if (!form.validate()) return;
    setIsSaving(true);
    await form.save(sourceId);
    onClose();
  };

  return (
    <AppDialog
      open
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId="due-settings-dialog"
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DueSettingsSection isAlone form={form} disabled={isSaving} />
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => void save()}
          disabled={isSaving || status !== "ready"}
          loading={isSaving}
          data-testid="due-settings-save"
        >
          Save changes
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default DueSettingsDialog;
