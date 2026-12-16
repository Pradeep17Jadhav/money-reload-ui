"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { contactsService } from "@/services/finance/entities";
import type { Contact, CreateContactPayload } from "@/types/FinanceTypes";
import { Relationship } from "@/types/FinanceTypes";
import { RELATIONSHIP_OPTIONS } from "@/constants/records";
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Button,
} from "@mui/material";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import {
  CardGrid,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  FormStack,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { usePendingDelete } from "@/hooks/Common/usePendingDelete";
import EntityCard from "@/components/Common/EntityCard/EntityCard";
import AddButton from "@/components/Common/AddButton/AddButton";

const ContactsPage = () => {
  const { authorisedRequest } = useAuth();
  const {
    items,
    loading,
    error,
    reload: load,
  } = useCachedList<Contact>(
    "contacts",
    (req) =>
      contactsService.list(req) as Promise<{ items?: Contact[] } | Contact[]>,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [form, setForm] = useState<CreateContactPayload>({
    name: "",
    relationship: Relationship.OTHER,
  });
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", relationship: Relationship.OTHER });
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
    setDialogOpen(true);
  };
  const save = async () => {
    try {
      if (editing)
        await contactsService.update(authorisedRequest, editing.id, form);
      else await contactsService.create(authorisedRequest, form);
      setDialogOpen(false);
      load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Save failed");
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
      {(error || actionError) && (
        <ErrorBanner>{error || actionError}</ErrorBanner>
      )}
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
        onClose={() => setDialogOpen(false)}
        size="sm"
        fullScreen
      >
        <DialogTitle>{editing ? "Edit contact" : "Add contact"}</DialogTitle>
        <DialogContent>
          <FormStack>
            <TextField
              label="Name"
              size="small"
              fullWidth
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Mobile"
              size="small"
              fullWidth
              value={form.mobile ?? ""}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            />
            <TextField
              label="Email"
              size="small"
              fullWidth
              value={form.email ?? ""}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <TextField
              label="City"
              size="small"
              fullWidth
              value={form.city ?? ""}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <TextField
              label="Country"
              size="small"
              fullWidth
              value={form.country ?? ""}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
            <TextField
              select
              label="Relationship"
              size="small"
              fullWidth
              value={form.relationship}
              onChange={(e) =>
                setForm({
                  ...form,
                  relationship: e.target.value as Relationship,
                })
              }
            >
              {RELATIONSHIP_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Notes"
              size="small"
              fullWidth
              multiline
              value={form.notes ?? ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </FormStack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>
            Save
          </Button>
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
