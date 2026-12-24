"use client";

import { useState } from "react";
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
import { merchantsService } from "@/services/finance/entities";
import type { Merchant, CreateMerchantPayload } from "@/types/FinanceTypes";
import { MerchantType } from "@/types/FinanceTypes";
import { MERCHANT_TYPE_OPTIONS } from "@/constants/records";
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

const MerchantsPage = () => {
  const { authorisedRequest } = useAuth();
  const {
    items,
    loading,
    error,
    reload: load,
  } = useCachedList<Merchant>(
    "merchants",
    (req) =>
      merchantsService.list(req) as Promise<
        { items?: Merchant[] } | Merchant[]
      >,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Merchant | null>(null);
  const [form, setForm] = useState<CreateMerchantPayload>({
    name: "",
    type: MerchantType.OTHER,
  });
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", type: MerchantType.OTHER });
    setDialogOpen(true);
  };
  const openEdit = (m: Merchant) => {
    setEditing(m);
    setForm({
      name: m.name,
      location: m.location ?? undefined,
      type: m.type,
      notes: m.notes ?? undefined,
    });
    setDialogOpen(true);
  };
  const save = async () => {
    try {
      if (editing)
        await merchantsService.update(authorisedRequest, editing.id, form);
      else await merchantsService.create(authorisedRequest, form);
      setDialogOpen(false);
      load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Save failed");
    }
  };
  const deletion = usePendingDelete<Merchant>(async (item) => {
    try {
      await merchantsService.remove(authorisedRequest, item.id);
      load();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Delete failed");
    }
  });

  return (
    <WorkspacePage
      title="Merchants"
      subtitle="Shops and services you pay, so expenses are quicker to record."
      actions={<AddButton onClick={openCreate}>Add merchant</AddButton>}
    >
      {(error || actionError) && (
        <ErrorBanner>{error || actionError}</ErrorBanner>
      )}
      {loading ? (
        <LoadingState label="Loading merchants" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No merchants yet"
          message="Add a merchant you pay."
        />
      ) : (
        <CardGrid>
          {items.map((m) => (
            <EntityCard
              key={m.id}
              title={m.name}
              meta={
                <>
                  <span>{m.type}</span>
                  {m.location && <span>{m.location}</span>}
                </>
              }
              onEdit={() => openEdit(m)}
              onDelete={() => deletion.ask(m)}
              noun="merchant"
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
        <DialogTitle>{editing ? "Edit merchant" : "Add merchant"}</DialogTitle>
        <DialogContent>
          <FormStack>
            <TextField
              label="Name"
              fullWidth
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Location"
              fullWidth
              value={form.location ?? ""}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <SelectField
              label="Type"
              fullWidth
              value={form.type}
              onValueChange={(value) =>
                setForm({ ...form, type: value as MerchantType })
              }
              options={MERCHANT_TYPE_OPTIONS}
            />
            <TextField
              label="Notes"
              fullWidth
              multiline
              value={form.notes ?? ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </FormStack>
        </DialogContent>
        <DialogActions>
          <ActionButton onClick={() => setDialogOpen(false)}>
            Cancel
          </ActionButton>
          <ActionButton variant="solid" onClick={save}>
            Save
          </ActionButton>
        </DialogActions>
      </AppDialog>
      <ConfirmDialog
        open={deletion.isOpen}
        title="Delete merchant"
        message="This merchant will be removed."
        busy={deletion.isDeleting}
        onCancel={deletion.cancel}
        onConfirm={() => {
          void deletion.confirm();
        }}
      />
    </WorkspacePage>
  );
};

const MerchantsRoutePage = () => (
  <RequireAuth>
    <MerchantsPage />
  </RequireAuth>
);
export default MerchantsRoutePage;
