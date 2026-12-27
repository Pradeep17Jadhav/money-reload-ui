"use client";

import { useState } from "react";
import BankIcon from "uireload/icons/BankOutlined";
import {
  ActionButton,
  DialogActions,
  DialogContent,
  DialogTitle,
  SelectField,
  TextField,
} from "@/components/Elements";
import { useAuth } from "@/contexts/authContext";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { banksService } from "@/services/finance/entities";
import type { Bank, CreateBankPayload } from "@/types/FinanceTypes";
import { AccountType } from "@/types/FinanceTypes";
import { ACCOUNT_TYPE_OPTIONS, labelForEnumValue } from "@/constants/records";
import { POPULAR_BANKS } from "@/constants/popularBanks";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import DialogPreview from "@/components/Common/AppDialog/DialogPreview";
import MoreOptions from "@/components/Common/AppDialog/MoreOptions";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import BankLogo from "@/components/Cards/BankLogo";
import EntityCard from "@/components/Common/EntityCard/EntityCard";
import AddButton from "@/components/Common/AddButton/AddButton";

import styles from "@/components/Common/AppDialog/DialogForm.module.css";

const emptyForm: CreateBankPayload = {
  name: "",
  accountLast4: "",
  accountHolderName: "",
  accountType: AccountType.SAVINGS,
  logoKey: undefined,
};

const BankAccountsPage = () => {
  const { authorisedRequest } = useAuth();
  const {
    items,
    loading,
    error,
    reload: load,
  } = useCachedList<Bank>(
    "bankAccounts",
    (req) => banksService.list(req) as Promise<{ items?: Bank[] } | Bank[]>,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Bank | null>(null);
  const [form, setForm] = useState<CreateBankPayload>({ ...emptyForm });
  const [customMode, setCustomMode] = useState(false);
  const [touched, setTouched] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setCustomMode(false);
    setTouched(false);
    setDialogError(null);
    setDialogOpen(true);
  };

  const openEdit = (bank: Bank) => {
    setEditing(bank);
    const popular = POPULAR_BANKS.find((b) => b.name === bank.name);
    setCustomMode(!popular);
    setForm({
      name: bank.name,
      branch: bank.branch ?? undefined,
      accountLast4: bank.accountLast4,
      accountHolderName: bank.accountHolderName,
      accountType: bank.accountType,
      notes: bank.notes ?? undefined,
      logoKey: bank.logoKey ?? undefined,
    });
    setTouched(false);
    setDialogError(null);
    setDialogOpen(true);
  };

  const last4Valid = /^\d{4}$/.test(form.accountLast4);
  const nameValid = form.name.trim().length > 0;
  const holderValid = form.accountHolderName.trim().length > 0;
  const isValid = nameValid && holderValid && last4Valid;

  const save = async () => {
    setTouched(true);
    if (!isValid) return;
    setIsSaving(true);
    setDialogError(null);
    try {
      if (editing) {
        await banksService.update(authorisedRequest, editing.id, form);
      } else {
        await banksService.create(authorisedRequest, form);
      }
      setDialogOpen(false);
      load();
    } catch (e) {
      setDialogError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const deletion = usePendingDelete<Bank>(async (bank) => {
    try {
      await banksService.remove(authorisedRequest, bank.id);
      load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Delete failed");
    }
  });

  return (
    <WorkspacePage
      title="Bank Accounts"
      subtitle="The accounts your cards, deposits and payments are linked to."
      actions={<AddButton onClick={openCreate}>Add bank account</AddButton>}
    >
      {(error || actionError) && <ErrorBanner>{error || actionError}</ErrorBanner>}
      {loading ? (
        <LoadingState label="Loading bank accounts" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No bank accounts yet"
          message="Add a bank account to link cards and deposits."
        />
      ) : (
        <CardGrid>
          {items.map((bank) => {
            return (
              <EntityCard
                key={bank.id}
                noun="bank account"
                title={bank.name}
                icon={<BankLogo bankName={bank.name} size={32} />}
                meta={
                  <>
                    <span>{bank.accountHolderName}</span>
                    <span>····{bank.accountLast4}</span>
                    <span>{bank.accountType}</span>
                    {bank.branch && <span>{bank.branch}</span>}
                    {bank.linkedDebitCards.length +
                      bank.linkedCreditCards.length +
                      bank.linkedFDs.length +
                      bank.linkedRDs.length >
                      0 && (
                      <span>
                        Linked: {bank.linkedDebitCards.length} debit,{" "}
                        {bank.linkedCreditCards.length} credit, {bank.linkedFDs.length} FD,{" "}
                        {bank.linkedRDs.length} RD
                      </span>
                    )}
                  </>
                }
                onEdit={() => openEdit(bank)}
                onDelete={() => deletion.ask(bank)}
              />
            );
          })}
        </CardGrid>
      )}

      <AppDialog
        open={dialogOpen}
        onClose={isSaving ? undefined : () => setDialogOpen(false)}
        busy={isSaving}
      >
        <DialogTitle>{editing ? "Edit bank account" : "Add bank account"}</DialogTitle>
        <DialogContent>
          <DialogBanner message={dialogError} />
          <div className={styles.stack}>
            <DialogPreview
              icon={
                form.name.trim() ? (
                  <BankLogo bankName={form.name} size={30} />
                ) : (
                  <BankIcon size="1.5rem" aria-hidden="true" />
                )
              }
              title={form.name.trim() || "New bank account"}
              subtitle={form.accountHolderName.trim() || labelForEnumValue(form.accountType ?? "")}
              amount={`•••• ${form.accountLast4 || "0000"}`}
            />
            <SelectField
              label="Bank"
              fullWidth
              value={customMode ? "Other" : form.name}
              onValueChange={(value) => {
                const val = value;
                if (val === "Other") {
                  setCustomMode(true);
                  setForm({ ...form, name: "", logoKey: undefined });
                } else {
                  setCustomMode(false);
                  const bank = POPULAR_BANKS.find((b) => b.name === val);
                  setForm({
                    ...form,
                    name: val,
                    logoKey: bank?.slug ?? undefined,
                  });
                }
              }}
              renderValue={(option) => {
                const val = option?.value;
                const bank = POPULAR_BANKS.find((b) => b.name === val);
                return (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    {bank && <BankLogo bankName={bank.name} size={18} />}
                    {val || "Select a bank"}
                  </span>
                );
              }}
              options={[
                { value: "", label: "Select a bank" },
                ...POPULAR_BANKS.map((bank) => ({
                  value: bank.name,
                  label: (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <BankLogo bankName={bank.name} size={18} />
                      {bank.name}
                    </span>
                  ),
                })),
                { value: "Other", label: "Other (type manually)" },
              ]}
              error={touched && !nameValid && !customMode}
              helperText={touched && !nameValid && !customMode ? "Choose a bank." : undefined}
            />
            {customMode && (
              <TextField
                label="Bank name"
                fullWidth
                value={form.name ?? ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={touched && !nameValid}
                helperText={touched && !nameValid ? "Enter the name of the bank." : undefined}
              />
            )}
            <TextField
              label="Account holder"
              fullWidth
              value={form.accountHolderName ?? ""}
              onChange={(e) => setForm({ ...form, accountHolderName: e.target.value })}
              error={touched && !holderValid}
              helperText={touched && !holderValid ? "Enter a name." : undefined}
            />
            <div className={styles.pair}>
              <TextField
                label="Last 4 digits"
                fullWidth
                value={form.accountLast4}
                onChange={(e) =>
                  setForm({
                    ...form,
                    accountLast4: e.target.value.replace(/\D/g, "").slice(0, 4),
                  })
                }
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                error={touched && !last4Valid}
                helperText={touched && !last4Valid ? "Enter exactly 4 digits" : undefined}
              />
              <SelectField
                label="Account type"
                fullWidth
                value={form.accountType}
                onValueChange={(value) => setForm({ ...form, accountType: value as AccountType })}
                options={ACCOUNT_TYPE_OPTIONS}
              />
            </div>
            <MoreOptions label="Branch and notes">
              <TextField
                label="Branch"
                fullWidth
                value={form.branch ?? ""}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
              />
              <TextField
                label="Notes"
                fullWidth
                value={form.notes ?? ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                multiline
                minRows={2}
              />
            </MoreOptions>
          </div>
        </DialogContent>
        <DialogActions>
          <ActionButton variant="outline" onClick={() => setDialogOpen(false)} disabled={isSaving}>
            Cancel
          </ActionButton>
          <ActionButton
            variant="solid"
            onClick={() => void save()}
            disabled={isSaving}
            loading={isSaving}
          >
            {editing ? "Save changes" : "Add"}
          </ActionButton>
        </DialogActions>
      </AppDialog>
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete bank account"
        message="This bank account will be removed."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => {
          void deletion.confirm();
        }}
      />
    </WorkspacePage>
  );
};

const BankAccountsRoutePage = () => (
  <RequireAuth>
    <BankAccountsPage />
  </RequireAuth>
);

export default BankAccountsRoutePage;
