"use client";

import { useState } from "react";
import PersonIcon from "uireload/icons/PersonOutlined";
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
import { contactsService } from "@/services/finance/entities";
import type { Contact, CreateContactPayload } from "@/types/FinanceTypes";
import { Relationship } from "@/types/FinanceTypes";
import { RELATIONSHIP_OPTIONS, labelForEnumValue } from "@/constants/records";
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
import EntityCard from "@/components/Common/EntityCard/EntityCard";
import AddButton from "@/components/Common/AddButton/AddButton";

import styles from "@/components/Common/AppDialog/DialogForm.module.css";

const ContactsPage = () => {
  const { authorisedRequest } = useAuth();
  const {
    items,
    loading,
    error,
    reload: load,
  } = useCachedList<Contact>(
    "contacts",
    (req) => contactsService.list(req) as Promise<{ items?: Contact[] } | Contact[]>,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState<CreateContactPayload>({
    name: "",
    relationship: Relationship.OTHER,
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [isTouched, setIsTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", relationship: Relationship.OTHER });
    setDialogError(null);
    setIsTouched(false);
    setDialogOpen(true);
  };
  const openEdit = (c: Contact) => {
    setEditing(c);
    setForm({
      name: c.name,
      mobile: c.mobile ?? undefined,
      email: c.email ?? undefined,
      city: c.city ?? undefined,
      country: c.country,
      relationship: c.relationship,
      notes: c.notes ?? undefined,
    });
    setDialogError(null);
    setIsTouched(false);
    setDialogOpen(true);
  };
  const nameError = isTouched && !form.name.trim() ? "Enter a name." : undefined;
  const save = async () => {
    setIsTouched(true);
    if (!form.name.trim()) return;
    setIsSaving(true);
    setDialogError(null);
    try {
      if (editing) await contactsService.update(authorisedRequest, editing.id, form);
      else await contactsService.create(authorisedRequest, form);
      setDialogOpen(false);
      load();
    } catch (e) {
      setDialogError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  };
  const deletion = usePendingDelete<Contact>(async (item) => {
    try {
      await contactsService.remove(authorisedRequest, item.id);
      load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Delete failed");
    }
  });

  return (
    <WorkspacePage
      title="Contacts"
      subtitle="People you pay or receive money from."
      actions={<AddButton onClick={openCreate}>Add contact</AddButton>}
    >
      {(error || actionError) && <ErrorBanner>{error || actionError}</ErrorBanner>}
      {loading ? (
        <LoadingState label="Loading contacts" />
      ) : items.length === 0 ? (
        <EmptyState title="No contacts yet" message="Add a person you pay." />
      ) : (
        <CardGrid>
          {items.map((c) => (
            <EntityCard
              key={c.id}
              title={c.name}
              meta={
                <>
                  <span>{c.relationship}</span>
                  {c.city && (
                    <span>
                      {c.city}
                      {c.country ? `, ${c.country}` : ""}
                    </span>
                  )}
                  {c.mobile && <span>{c.mobile}</span>}
                  {c.email && <span>{c.email}</span>}
                </>
              }
              onEdit={() => openEdit(c)}
              onDelete={() => deletion.ask(c)}
              noun="contact"
            />
          ))}
        </CardGrid>
      )}
      <AppDialog
        open={dialogOpen}
        onClose={isSaving ? undefined : () => setDialogOpen(false)}
        busy={isSaving}
      >
        <DialogTitle>{editing ? "Edit contact" : "Add contact"}</DialogTitle>
        <DialogContent>
          <DialogBanner message={dialogError} />
          <div className={styles.stack}>
            <DialogPreview
              icon={<PersonIcon size="1.5rem" aria-hidden="true" />}
              title={form.name.trim() || "New contact"}
              subtitle={labelForEnumValue(form.relationship ?? "")}
              facts={[
                ...(form.mobile ? [{ label: "Mobile", value: form.mobile }] : []),
                ...(form.city ? [{ label: "City", value: form.city }] : []),
              ]}
            />
            <TextField
              label="Name"
              fullWidth
              value={form.name ?? ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={!!nameError}
              helperText={nameError}
            />
            <div className={styles.pair}>
              <SelectField
                label="Relationship"
                fullWidth
                value={form.relationship}
                onValueChange={(value) => setForm({ ...form, relationship: value as Relationship })}
                options={RELATIONSHIP_OPTIONS}
              />
              <TextField
                label="Mobile"
                fullWidth
                value={form.mobile ?? ""}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                type="tel"
              />
            </div>
            <TextField
              label="Email"
              fullWidth
              value={form.email ?? ""}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              type="email"
            />
            <MoreOptions label="City, country and notes">
              <div className={styles.pair}>
                <TextField
                  label="City"
                  fullWidth
                  value={form.city ?? ""}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
                <TextField
                  label="Country"
                  fullWidth
                  value={form.country ?? ""}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
              </div>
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
        title="Delete contact"
        message="This contact will be removed."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => {
          void deletion.confirm();
        }}
      />
    </WorkspacePage>
  );
};

const ContactsRoutePage = () => (
  <RequireAuth>
    <ContactsPage />
  </RequireAuth>
);
export default ContactsRoutePage;
