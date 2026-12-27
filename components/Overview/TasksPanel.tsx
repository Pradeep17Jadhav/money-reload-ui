"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Meter } from "uireload/components/meter";
import { ListRows } from "@/components/Common/ListRow/ListRow";
import DueRow from "@/components/Dues/DueRow";
import { buildOverview, duesWindow } from "@/components/Dues/dueHelpers";
import { PATHS } from "@/constants/path";
import { formatPaise } from "@/helpers/money";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { listDues } from "@/services/finance/dues";
import type { AuthedRequest } from "@/services/finance/records";
import OverviewPanel from "./OverviewPanel";

import styles from "./Overview.module.css";

const SHOWN = 4;

/** What is late and what comes next. It is settled on Tasks. */
const TasksPanel = ({ today }: { today: string }) => {
  const router = useRouter();
  const month = today.slice(0, 7);
  const load = useCallback(
    (request: AuthedRequest) => listDues(request, duesWindow(month, today)),
    [month, today],
  );
  // The key of the Tasks page, so each finds what the other has read.
  const { data, error, isLoading } = useCachedRequest(`dues::${month}::${today}`, load);
  const { lists, totals, cleared, countable } = useMemo(
    () => buildOverview(data ?? [], month),
    [data, month],
  );
  const next = [...lists.overdue, ...lists.upcoming].slice(0, SHOWN);

  return (
    <OverviewPanel
      title="Tasks"
      href={PATHS.TASKS}
      className={styles.tasks}
      isLoading={isLoading}
      error={error}
      empty={
        next.length === 0 && countable === 0 && "Bills, reminders and due dates will show here."
      }
      testId="overview-tasks"
    >
      {countable > 0 && (
        <Meter
          label="Cleared this month"
          value={cleared}
          max={countable}
          size="sm"
          formatValue={(value) => `${value} of ${countable}`}
        />
      )}
      {lists.overdue.length > 0 && (
        <p className={styles.late}>
          {lists.overdue.length} overdue
          {totals.overdue > 0 && `, ${formatPaise(totals.overdue)}`}
        </p>
      )}
      {next.length > 0 ? (
        <ListRows label="Next tasks">
          {next.map((entry) => (
            <DueRow
              key={entry.id}
              entry={entry}
              today={today}
              onOpen={() => router.push(PATHS.TASKS)}
            />
          ))}
        </ListRows>
      ) : (
        <p className={styles.empty}>Nothing is late or coming up.</p>
      )}
    </OverviewPanel>
  );
};

export default TasksPanel;
