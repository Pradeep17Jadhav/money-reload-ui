"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { TouchEvent } from "react";
import { Chip, Snackbar, useMediaQuery } from "uireload";
import CalendarMonthOutlinedIcon from "uireload/icons/CalendarMonthOutlined";
import CardBillDialog from "@/components/Cards/CardBillDialog/CardBillDialog";
import AddButton from "@/components/Common/AddButton/AddButton";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import DueCalendar from "@/components/Dues/DueCalendar";
import DueDetailsDialog from "@/components/Dues/DueDetailsDialog";
import type { DueAction } from "@/components/Dues/DueDetailsDialog";
import DueRow from "@/components/Dues/DueRow";
import ReminderDialog from "@/components/Dues/ReminderDialog";
import LoanPaymentDialog from "@/components/Loans/LoanPaymentDialog/LoanPaymentDialog";
import { deleteExpense } from "@/services/finance/records";
import RecurringPaymentDialog from "@/components/Recurring/RecurringPaymentDialog/RecurringPaymentDialog";
import {
  buildOverview,
  duesWindow,
  groupByType,
  needsDetails,
  upcomingSections,
} from "@/components/Dues/dueHelpers";
import { deliveryText } from "@/components/Dues/dueAlerts";
import type { DueTab } from "@/components/Dues/dueHelpers";
import { ActionButton, IconButton } from "@/components/Elements";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingState,
  WorkspacePage,
} from "@/components/Workspace";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { formatDateOnly, todayAsDateOnly } from "@/helpers/dates";
import { formatPaise } from "@/helpers/money";
import { useExpandingSheet } from "@/hooks/Common/useExpandingSheet";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import {
  completeDue,
  getCardAndBill,
  getReminder,
  listDues,
  removeReminder,
  reopenDue,
  saveDueSettings,
  skipDue,
} from "@/services/finance/dues";
import type { Undo } from "@/services/finance/dues";
import { getRecurringItem, removeRecurringPayment } from "@/services/finance/recurring";
import type { AuthedRequest } from "@/services/finance/records";
import type { DueAlert, DueEntry, Reminder } from "@/types/DueTypes";
import type { Card, CardBill, RecurringItem, RecurringPayment } from "@/types/FinanceTypes";

import styles from "./Tasks.module.css";

type Editing = { reminder: Reminder | null; alerts: DueAlert[] | null; date: string };
type Paying = { card: Card; bill: CardBill | null; month: string; paid: boolean };
type Notice = { message: string; undo: Undo | null };
type PayingRecurring = { entry: DueEntry; item: RecurringItem };

const EMPTY_COPY: Record<DueTab, { title: string; message: string }> = {
  upcoming: { title: "Nothing coming up", message: "What is due next will be listed here." },
  overdue: { title: "Nothing is late", message: "You are on top of everything." },
  done: { title: "Nothing done yet", message: "What you pay or finish this month shows here." },
};

const TasksPage = () => {
  const { authorisedRequest } = useAuth();
  const isPhone = useMediaQuery("(max-width: 767px)");
  /** The list is beside the calendar, not under it. */
  const isWide = useMediaQuery("(min-width: 1180px)");
  /** On a phone the first swipe up lifts the list over the calendar. */
  const { slotRef, sheetRef, isFull, toggle } = useExpandingSheet(isPhone);
  const today = todayAsDateOnly();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [tab, setTab] = useState<DueTab>("upcoming");
  const [opened, setOpened] = useState<DueEntry | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [paying, setPaying] = useState<Paying | null>(null);
  const [payingLoan, setPayingLoan] = useState<DueEntry | null>(null);
  const [payingRecurring, setPayingRecurring] = useState<PayingRecurring | null>(null);
  const [deleting, setDeleting] = useState<DueEntry | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const load = useCallback(
    (request: AuthedRequest) => listDues(request, duesWindow(month, today)),
    [month, today],
  );
  const { data, error, isLoading, refetch } = useCachedRequest(`dues::${month}::${today}`, load);
  const overview = useMemo(() => buildOverview(data ?? [], month, today), [data, month, today]);

  /** Runs one change, then reads the list again. Resolves to whether it worked. */
  const run = async (change: () => Promise<Undo | void>, message: string | null) => {
    setIsBusy(true);
    setActionError(null);
    try {
      const undo = await change();
      if (message !== null) setNotice({ message, undo: undo ?? null });
      refetch();
      return true;
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const openBill = async (entry: DueEntry, paid: boolean) => {
    setIsBusy(true);
    setActionError(null);
    try {
      const found = await getCardAndBill(authorisedRequest, entry);
      setPaying({ ...found, month: entry.occurrence, paid });
      setOpened(null);
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
    } finally {
      setIsBusy(false);
    }
  };

  const openEntry = (entry: DueEntry) => {
    setActionError(null);
    setOpened(entry);
  };

  const complete = async (entry: DueEntry, details: { amount?: number; paidOn?: string } = {}) => {
    const done =
      entry.source === "card_statement"
        ? "bill received"
        : entry.kind === "bill"
          ? "marked as paid"
          : "done";
    const worked = await run(
      () => completeDue(authorisedRequest, entry, { today, ...details }),
      `${entry.title} ${done}.`,
    );
    if (worked) setOpened(null);
  };

  /**
   * A recurring item that requires payment is paid in its own dialog, which records the expense it makes.
   * One that does not is marked done straight away.
   */
  const payRecurring = async (entry: DueEntry) => {
    setIsBusy(true);
    setActionError(null);
    let item: RecurringItem;
    try {
      item = await getRecurringItem(authorisedRequest, entry.sourceId);
    } catch (thrown) {
      setActionError(getAuthErrorCopy(thrown).banner);
      return;
    } finally {
      setIsBusy(false);
    }

    if (!item.requiresPayment) {
      await complete(entry);
      return;
    }
    setOpened(null);
    setPayingRecurring({ entry, item });
  };

  const recurringPaid = (payment: RecurringPayment) => {
    const current = payingRecurring;
    setPayingRecurring(null);
    if (current === null) return;
    setNotice({
      message: `${current.item.title} marked as paid. It is recorded in Expenses.`,
      undo: () => removeRecurringPayment(authorisedRequest, current.item.id, payment.id),
    });
    refetch();
  };

  /** The tick of a row. It asks first only when there is something to choose or to enter. */
  const quickComplete = (entry: DueEntry) => {
    if (entry.source === "card_statement") void openBill(entry, false);
    else if (entry.source === "card_due" && entry.recordId !== null) void openBill(entry, true);
    else if (entry.source === "recurring") void payRecurring(entry);
    else if (entry.source === "loan_payment") setPayingLoan(entry);
    else if (needsDetails(entry)) openEntry(entry);
    else void complete(entry);
  };

  const handleAction = async (action: DueAction) => {
    const entry = opened;
    if (entry === null) return;

    switch (action.type) {
      case "complete":
        if (entry.source === "recurring") await payRecurring(entry);
        else if (entry.source === "loan_payment") {
          setOpened(null);
          setPayingLoan(entry);
        } else await complete(entry, { amount: action.amount, paidOn: action.paidOn });
        break;
      case "skip":
        if (await run(() => skipDue(authorisedRequest, entry), `${entry.title} skipped.`)) {
          setOpened(null);
        }
        break;
      case "reopen":
        if (await run(() => reopenDue(authorisedRequest, entry), null)) setOpened(null);
        break;
      case "bill":
        await openBill(entry, action.paid);
        break;
      case "settings": {
        let problem: string | null = null;
        const worked = await run(async () => {
          problem = deliveryText(await saveDueSettings(authorisedRequest, entry, action.patch));
        }, null);
        if (worked) {
          setNotice({ message: `Saved for every date of ${entry.title}. ${problem ?? ""}`.trim(), undo: null });
          setOpened(null);
        }
        break;
      }
      case "edit":
        await run(async () => {
          const reminder = await getReminder(authorisedRequest, entry.sourceId);
          setEditing({ reminder, alerts: entry.alerts, date: entry.date });
          setOpened(null);
        }, null);
        break;
      case "delete":
        setDeleting(entry);
        setOpened(null);
        break;
    }
  };

  const changeMonth = (next: string) => {
    setMonth(next);
    setSelectedDay(null);
  };

  /** The calendar's own nav buttons move its month and report it, so a swipe does the same as a tap. */
  const calendarRef = useRef<HTMLElement>(null);

  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const onCalendarTouchStart = (event: TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    swipeStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const onCalendarTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    const touch = event.changedTouches[0];
    if (!isPhone || !start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    // Pick the calendar's own button, so the swipe moves the month the same way a tap does.
    const buttons = [
      ...(calendarRef.current?.querySelectorAll<HTMLButtonElement>(".uir-calendar__nav-button") ?? []),
    ];
    const wanted = dx < 0 ? /next/i : /prev/i;
    const labelled = buttons.find((button) => wanted.test(button.getAttribute("aria-label") ?? ""));
    (labelled ?? (dx < 0 ? buttons.at(-1) : buttons[0]))?.click();
  };

  const ofDay =
    selectedDay === null ? null : overview.month.filter((entry) => entry.date === selectedDay);
  const listed = overview.lists[tab];

  const rows = (entries: DueEntry[]) => (
    <ul className={styles.list}>
      {entries.map((entry) => (
        <DueRow
          key={entry.id}
          entry={entry}
          today={today}
          busy={isBusy}
          onOpen={openEntry}
          onComplete={quickComplete}
        />
      ))}
    </ul>
  );

  const list = () => {
    if (isLoading) return <LoadingState label="Loading tasks" />;

    if (ofDay !== null) {
      if (ofDay.length === 0) {
        return (
          <EmptyState
            title="A free day"
            message="Nothing is due on this day."
            icon={<CalendarMonthOutlinedIcon size="1.5rem" />}
            action={
              <ActionButton
                variant="outline"
                onClick={() => setEditing({ reminder: null, alerts: null, date: selectedDay ?? today })}
              >
                Add something
              </ActionButton>
            }
          />
        );
      }

      return groupByType(ofDay).map((section) => (
        <section key={section.title} aria-label={section.title}>
          <h3 className={styles.sectionTitle}>{section.title}</h3>
          {rows(section.entries)}
        </section>
      ));
    }

    if (listed.length === 0) {
      return (
        <EmptyState {...EMPTY_COPY[tab]} icon={<CalendarMonthOutlinedIcon size="1.5rem" />} />
      );
    }

    return tab === "upcoming"
      ? upcomingSections(listed, today).map((section) => (
          <section key={section.title} aria-label={section.title}>
            <h3 className={styles.sectionTitle}>{section.title}</h3>
            {rows(section.entries)}
          </section>
        ))
      : rows(listed);
  };

  const totals = [
    { label: "Upcoming", value: overview.totals.upcoming, tone: "neutral" },
    { label: "Overdue", value: overview.totals.overdue, tone: "down" },
    { label: "Paid", value: overview.totals.done, tone: "up" },
  ];

  const addButton = (
    <AddButton
      className={styles.add}
      onClick={() => setEditing({ reminder: null, alerts: null, date: selectedDay ?? today })}
    >
      Add task
    </AddButton>
  );

  return (
    <WorkspacePage
      title="Tasks"
      isTitleHidden
      className={styles.page}
    >
      {error && <ErrorBanner>{error}</ErrorBanner>}
      {actionError && opened === null && <ErrorBanner>{actionError}</ErrorBanner>}

      {/* It floats on a phone, so it is outside of the list that slides. */}
      {isPhone && <div data-page-actions="">{addButton}</div>}

      <div className={styles.layout} data-testid="dues-page">
        <section
          ref={calendarRef}
          className={styles.calendar}
          aria-label="Calendar"
          inert={isFull}
          onTouchStart={onCalendarTouchStart}
          onTouchEnd={onCalendarTouchEnd}
        >
          <div className={styles.summary}>
            <p className={styles.cleared}>
              Cleared{" "}
              <b>
                {overview.cleared} / {overview.countable}
              </b>
            </p>
            <dl className={styles.totals}>
              {totals.map(({ label, value, tone }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd data-tone={value > 0 ? tone : undefined}>{formatPaise(value)}</dd>
                </div>
              ))}
            </dl>
            {!isPhone && !isWide && addButton}
          </div>
          <DueCalendar
            entries={overview.month}
            view={isPhone ? "dots" : "board"}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onMonthChange={changeMonth}
          />
        </section>

        <div className={styles.slot} ref={slotRef}>
          <section
            className={styles.sheet}
            aria-label="List"
            ref={sheetRef}
            data-testid="dues-sheet"
            data-full={isFull ? "" : undefined}
          >
            {isWide && addButton}
            <div className={styles.sheetHead}>
              {isPhone && (
                <IconButton
                  size="sm"
                  className={styles.handle}
                  onClick={toggle}
                  aria-label={isFull ? "Show the calendar" : "Show the list on the full screen"}
                  aria-expanded={isFull}
                >
                  <span className={styles.grip} />
                </IconButton>
              )}
              {selectedDay === null ? (
                <SegmentedTabs
                  fullWidth
                  ariaLabel="Which tasks to list"
                  options={[
                    { value: "upcoming", label: "Upcoming" },
                    { value: "overdue", label: "Overdue", count: overview.lists.overdue.length || undefined },
                    { value: "done", label: "Done" },
                  ]}
                  value={tab}
                  onChange={(value) => {
                    setTab(value as DueTab);
                    sheetRef.current?.scrollTo?.({ top: 0, behavior: "instant" });
                  }}
                />
              ) : (
                <Chip
                  intent="remove"
                  removeLabel="Show every day"
                  onRemove={() => setSelectedDay(null)}
                  size="lg"
                >
                  {formatDateOnly(selectedDay)}
                </Chip>
              )}
            </div>
            {list()}
          </section>
        </div>
      </div>

      {opened && (
        <DueDetailsDialog
          key={opened.id}
          entry={opened}
          today={today}
          busy={isBusy}
          error={actionError}
          onClose={() => setOpened(null)}
          onAction={(action) => void handleAction(action)}
        />
      )}
      {editing && (
        <ReminderDialog
          key={editing.reminder?.id ?? "new"}
          reminder={editing.reminder}
          alerts={editing.alerts}
          initialDate={editing.date}
          onClose={() => setEditing(null)}
          onSaved={(saved, delivery) => {
            setEditing(null);
            const problem =
              delivery === "failed"
                ? "Its alerts were not. Open it to set them again."
                : deliveryText(delivery);
            setNotice({ message: `${saved.title} saved. ${problem ?? ""}`.trim(), undo: null });
            refetch();
          }}
        />
      )}
      <CardBillDialog
        open={paying !== null}
        card={paying?.card ?? null}
        bill={paying?.bill ?? null}
        initialMonth={paying?.month}
        startPaid={paying?.paid}
        onClose={() => setPaying(null)}
        onSaved={() => {
          setNotice({ message: "Card bill saved.", undo: null });
          refetch();
        }}
      />
      {payingLoan !== null && (
        <LoanPaymentDialog
          key={payingLoan.id}
          loan={{ id: payingLoan.sourceId, title: payingLoan.title }}
          dueDate={payingLoan.date}
          onClose={() => setPayingLoan(null)}
          onSkip={() => {
            const entry = payingLoan;
            setPayingLoan(null);
            void run(() => skipDue(authorisedRequest, entry), `${entry.title} skipped.`);
          }}
          onPaid={(expense) => {
            setPayingLoan(null);
            setNotice({
              message: `${payingLoan.title} marked as paid. It is recorded in Expenses.`,
              undo: () => deleteExpense(authorisedRequest, expense.id),
            });
            refetch();
          }}
        />
      )}
      {payingRecurring !== null && (
        <RecurringPaymentDialog
          key={`${payingRecurring.item.id}:${payingRecurring.entry.date}`}
          item={payingRecurring.item}
          dueDate={payingRecurring.entry.date}
          expectedAmount={payingRecurring.item.fixedAmount}
          onClose={() => setPayingRecurring(null)}
          onPaid={recurringPaid}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete ${deleting?.title ?? "this"}?`}
        message={
          deleting?.frequency
            ? "It is removed from every date, past and future. To leave out one date, use Skip this one."
            : "It is removed from your calendar."
        }
        busy={isBusy}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting === null) return;
          void run(
            () => removeReminder(authorisedRequest, deleting.sourceId),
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

const TasksRoutePage = () => (
  <RequireAuth>
    <TasksPage />
  </RequireAuth>
);

export default TasksRoutePage;
