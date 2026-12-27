"use client";

import { Suspense, useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Snackbar, useMediaQuery } from "uireload";
import EventRepeatOutlinedIcon from "uireload/icons/EventRepeatOutlined";
import AddButton from "@/components/Common/AddButton/AddButton";
import ListRow, { ListRows } from "@/components/Common/ListRow/ListRow";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import DueRow, { DuePicture } from "@/components/Dues/DueRow";
import { amountText, dueLook, duesWindow, needsDetails } from "@/components/Dues/dueHelpers";
import { ActionButton } from "@/components/Elements";
import RecurringDetailDialog from "@/components/Recurring/RecurringDetailDialog/RecurringDetailDialog";
import type { RecurringAction } from "@/components/Recurring/RecurringDetailDialog/RecurringDetailDialog";
import RecurringItemForm from "@/components/Recurring/RecurringItemForm/RecurringItemForm";
import { activeSections, entryOf, recurringTotals } from "@/components/Recurring/recurringHelpers";
import type { RecurringTab } from "@/components/Recurring/recurringHelpers";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { PATHS } from "@/constants/path";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { todayAsDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { formatFrequency } from "@/sdk/finance/recurring";
import { completeDue, listDues, reopenDue, skipDue } from "@/services/finance/dues";
import type { Undo } from "@/services/finance/dues";
import {
  listRecurringItems,
  removeRecurringItem,
  updateRecurringItem,
} from "@/services/finance/recurring";
import type { AuthedRequest } from "@/services/finance/records";
import { RecurringStatus } from "@/types/FinanceTypes";
import type { RecurringItem } from "@/types/FinanceTypes";
import type { DueEntry } from "@/types/DueTypes";

import styles from "@/components/Recurring/RecurringPages.module.css";

type Notice = { message: string; undo: Undo | null };

const TABS: { value: RecurringTab; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "stopped", label: "Stopped" },
];

const EMPTY_COPY: Record<RecurringTab, { title: string; message: string }> = {
  active: { title: "Nothing repeats yet", message: "Add your rent, bills and anything else that comes back." },
  paused: { title: "Nothing is paused", message: "Pause an item to take it off Dues for a while." },
  stopped: { title: "Nothing is stopped", message: "What has ended is kept here, with its payments." },
};

const STATUS_DONE: Record<RecurringTab, string> = {
  active: "is active again",
  paused: "is paused",
  stopped: "is stopped",
};

const RecurringItemsPage = () => {
  const { authorisedRequest } = useAuth();
  const search = useSearchParams();
  const isPhone = useMediaQuery("(max-width: 767px)");
  const today = todayAsDateOnly();
  const month = today.slice(0, 7);
  const [tab, setTab] = useState<RecurringTab>("active");
  const [openedId, setOpenedId] = useState<string | null>(null);
  // "new" adds an item; an item edits it; null leaves the form closed.
  const [form, setForm] = useState<RecurringItem | "new" | null>(
    search.get("new") === "1" ? "new" : null,
  );
  const [deleting, setDeleting] = useState<RecurringItem | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const { items, loading, error, reload } = useCachedList<RecurringItem>(
    "recurringItems",
    listRecurringItems,
  );
  // The same answer as on Dues, which knows what is overdue, paid and skipped, and the colours.
  const loadDues = useCallback(
    (request: AuthedRequest) => listDues(request, duesWindow(month, today)),
    [month, today],
  );
  const dues = useCachedRequest(`dues::${month}::${today}`, loadDues);

  const isLoading = loading || dues.isLoading;
  const totals = recurringTotals(items);
  const listed = items.filter(({ status }) => status === tab);
  const entryFor = (item: RecurringItem) => entryOf(item, dues.data ?? [], today);
  const opened = items.find(({ id }) => id === openedId) ?? null;

  /** Runs one change, then reads both lists again. Resolves to whether it worked. */
  const run = async (change: () => Promise<Undo | void>, message: string | null) => {
    setIsBusy(true);
    setActionError(null);
    try {
      const undo = await change();
      if (message !== null) setNotice({ message, undo: undo ?? null });
      reload();
      dues.refetch();
      return true;
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const finishForm = () => {
    setForm(null);
    // The "New" link opens the form with ?new=1; closing it leaves the address clean.
    if (search.get("new")) window.history.replaceState(null, "", PATHS.RECURRING_ITEMS);
  };

  const open = (id: string) => {
    setActionError(null);
    setOpenedId(id);
  };

  const complete = async (entry: DueEntry, details: { amount?: number; paidOn?: string } = {}) => {
    const worked = await run(
      () => completeDue(authorisedRequest, entry, { today, ...details }),
      `${entry.title} marked as paid.`,
    );
    if (worked) setOpenedId(null);
  };

  const setStatus = (item: RecurringItem, status: RecurringTab): Promise<Undo> => {
    const change = (next: RecurringStatus) =>
      updateRecurringItem(authorisedRequest, item.id, { status: next });

    return change(status as RecurringStatus).then(() => () => change(item.status));
  };

  const handleAction = async (item: RecurringItem, action: RecurringAction) => {
    const entry = entryFor(item);
    let worked = true;

    switch (action.type) {
      case "complete":
        await complete(entry, { amount: action.amount, paidOn: action.paidOn });
        return;
      case "skip":
        worked = await run(() => skipDue(authorisedRequest, entry), `${item.title} skipped.`);
        break;
      case "reopen":
        worked = await run(() => reopenDue(authorisedRequest, entry), null);
        break;
      case "status":
        worked = await run(
          () => setStatus(item, action.status),
          `${item.title} ${STATUS_DONE[action.status]}.`,
        );
        break;
      case "edit":
        setForm(item);
        break;
      case "delete":
        setDeleting(item);
        break;
    }
    if (worked) setOpenedId(null);
  };

  const list = () => {
    if (isLoading) return <LoadingState label="Loading recurring items" />;

    if (listed.length === 0) {
      return (
        <EmptyState {...EMPTY_COPY[tab]} icon={<EventRepeatOutlinedIcon size="1.5rem" />} />
      );
    }

    if (tab !== "active") {
      return (
        <ListRows label={TABS.find(({ value }) => value === tab)?.label ?? ""}>
          {listed.map((item) => {
            const entry = entryFor(item);

            return (
              <ListRow
                key={item.id}
                icon={<DuePicture entry={entry} />}
                color={dueLook(entry).color}
                title={item.title}
                amount={amountText(entry)}
                status={formatFrequency(item.frequency)}
                what={dueLook(entry).label}
                tone="faded"
                onOpen={() => open(item.id)}
                testId="recurring-row"
              />
            );
          })}
        </ListRows>
      );
    }

    return activeSections(listed.map(entryFor), today).map((section) => (
      <section key={section.title} aria-label={section.title}>
        <h3 className={styles.sectionTitle}>{section.title}</h3>
        <ListRows label={section.title}>
          {section.entries.map((entry) => (
            <DueRow
              key={entry.sourceId}
              entry={entry}
              today={today}
              busy={isBusy}
              onOpen={() => open(entry.sourceId)}
              onComplete={() =>
                needsDetails(entry) ? open(entry.sourceId) : void complete(entry)
              }
            />
          ))}
        </ListRows>
      </section>
    ));
  };

  const addButton = <AddButton onClick={() => setForm("new")}>Add recurring item</AddButton>;

  return (
    <WorkspacePage title="Recurring items" isTitleHidden className={styles.page}>
      {error && <ErrorBanner>{error}</ErrorBanner>}
      {dues.error && dues.error !== error && <ErrorBanner>{dues.error}</ErrorBanner>}
      {actionError && opened === null && <ErrorBanner>{actionError}</ErrorBanner>}
      {isPhone && <div data-page-actions="">{addButton}</div>}

      <div className={styles.layout} data-testid="recurring-page">
        <section className={styles.hero} aria-label="Summary">
          <p className={styles.count}>
            <b>{totals.active}</b> active
            {totals.variable > 0 && `, ${totals.variable} with a changing amount`}
          </p>
          <dl className={styles.totals}>
            <div>
              <dt>Per month</dt>
              <dd>{formatPaise(totals.monthly)}</dd>
            </div>
            <div>
              <dt>Per year</dt>
              <dd>{formatPaise(totals.yearly)}</dd>
            </div>
          </dl>
          {!isPhone && addButton}
        </section>

        <section className={styles.sheet} aria-label="List" data-testid="recurring-sheet">
          <div className={styles.tabs}>
            <SegmentedTabs
              fullWidth
              ariaLabel="Item status"
              options={TABS}
              value={tab}
              onChange={(value) => setTab(value as RecurringTab)}
            />
          </div>
          {list()}
        </section>
      </div>

      {opened && (
        <RecurringDetailDialog
          key={opened.id}
          item={opened}
          entry={entryFor(opened)}
          today={today}
          busy={isBusy}
          error={actionError}
          onClose={() => setOpenedId(null)}
          onAction={(action) => void handleAction(opened, action)}
        />
      )}
      {form !== null && (
        <RecurringItemForm
          key={form === "new" ? "new" : form.id}
          item={form === "new" ? undefined : form}
          onClose={finishForm}
          onSaved={(saved, problem) => {
            finishForm();
            setNotice({ message: problem ?? `${saved.title} saved.`, undo: null });
            reload();
            dues.refetch();
          }}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.title ?? "this"}?`}
        message="It is removed from every date, with its payments. To keep the payments, stop it instead."
        busy={isBusy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting === null) return;
          void run(
            () => removeRecurringItem(authorisedRequest, deleting.id),
            `${deleting.title} deleted.`,
          ).then(() => setDeleting(null));
        }}
      />
      <Snackbar
        open={notice !== null}
        onClose={() => setNotice(null)}
        placement="bottom-center"
        tone="success"
        action={
          notice?.undo ? (
            <ActionButton
              size="sm"
              onClick={() => {
                const { undo } = notice;
                setNotice(null);
                if (undo) void run(async () => void (await undo()), null);
              }}
            >
              Undo
            </ActionButton>
          ) : undefined
        }
      >
        {notice?.message ?? ""}
      </Snackbar>
    </WorkspacePage>
  );
};

const RecurringItemsRoutePage = () => (
  <RequireAuth>
    <Suspense fallback={<LoadingState label="Loading recurring items" />}>
      <RecurringItemsPage />
    </Suspense>
  </RequireAuth>
);

export default RecurringItemsRoutePage;
