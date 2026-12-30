"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import HandCoinIcon from "uireload/icons/HandCoinOutlined";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import { ActionButton, DialogActions, DialogContent, DialogTitle } from "@/components/Elements";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatPaise } from "@/helpers/money";
import { monthTotals } from "@/sdk/finance/salary";
import type { SalaryStructure } from "@/types/SalaryTypes";
import StructureEditor from "./StructureEditor";
import { structureErrors, structureOfDraft } from "./structureDraft";
import type { StructureDraft, StructureErrors } from "./structureDraft";

import formStyles from "@/components/Common/AppDialog/DialogForm.module.css";

type Props = {
  title: string;
  /** Names the salary in the preview. */
  name: string;
  submitLabel: string;
  initial: () => StructureDraft;
  /** The fields above the salary itself, such as the dates. */
  children: (state: { errors: StructureErrors; disabled: boolean }) => ReactNode;
  /** Problems with those fields. */
  validate: () => StructureErrors;
  onClose: () => void;
  /** Throws to show the server's message in the dialog. */
  onSubmit: (structure: SalaryStructure) => Promise<void>;
  testId: string;
};

/** The dialog around one month's pay: a new salary, an edit of it, or a change from a date on. */
const SalaryFormDialog = ({
  title,
  name,
  submitLabel,
  initial,
  children,
  validate,
  onClose,
  onSubmit,
  testId,
}: Props) => {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<StructureErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const structure = structureOfDraft(draft);
  const { gross, deducted, takeHome } = monthTotals(structure);

  const submit = async () => {
    const found = { ...validate(), ...structureErrors(draft) };
    setErrors(found);
    setBanner(found.structure ?? null);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      await onSubmit(structure);
    } catch (thrown) {
      const copy = getAuthErrorCopy(thrown);
      setErrors(copy.fields);
      setBanner(copy.banner ?? copy.fields.structure ?? "Check the fields and try again.");
      setIsSaving(false);
    }
  };

  return (
    <AppDialog
      open
      size="lg"
      onClose={isSaving ? undefined : onClose}
      busy={isSaving}
      testId={testId}
    >
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <div className={formStyles.thirds}>
          <DialogBanner message={banner} />
          <div className={formStyles.stack}>
            <DialogPreview
              icon={<HandCoinIcon size="1.5rem" aria-hidden="true" />}
              title={name}
              subtitle="Take-home"
              amount={formatPaise(takeHome)}
              isApart
              facts={[
                { label: "Earned a month", value: formatPaise(gross) },
                { label: "Deducted", value: formatPaise(deducted) },
              ]}
              testId="salary-preview"
            />
            {children({ errors, disabled: isSaving })}
          </div>
          <StructureEditor draft={draft} errors={errors} disabled={isSaving} onChange={setDraft} />
        </div>
      </DialogContent>
      <DialogActions>
        <ActionButton variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </ActionButton>
        <ActionButton
          variant="solid"
          onClick={() => void submit()}
          disabled={isSaving}
          loading={isSaving}
        >
          {submitLabel}
        </ActionButton>
      </DialogActions>
    </AppDialog>
  );
};

export default SalaryFormDialog;
