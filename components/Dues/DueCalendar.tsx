"use client";

import { useCallback, useMemo } from "react";
import type { CSSProperties } from "react";
import { Calendar } from "uireload";
import type { DueEntry } from "@/types/DueTypes";
import { dueLook, groupByDate, shortTitle } from "./dueHelpers";

import styles from "./DueCalendar.module.css";

type Props = {
  entries: DueEntry[];
  /** `board` writes the entries on each day; `dots` only marks the days. */
  view: "board" | "dots";
  selectedDay: string | null;
  /** `null` when the chosen day is pressed again. */
  onSelectDay: (day: string | null) => void;
  onMonthChange: (month: string) => void;
};

/** How many entries fit on a day of the board. */
const BOARD_ROWS = 3;
const MAX_DOTS = 3;

/** The month, with what falls on each day in the colour of the entry. */
const DueCalendar = ({ entries, view, selectedDay, onSelectDay, onMonthChange }: Props) => {
  const byDate = useMemo(() => groupByDate(entries), [entries]);

  const renderDay = useCallback(
    (day: string) => {
      const ofDay = byDate.get(day) ?? [];
      if (ofDay.length === 0) return null;

      if (view === "dots") {
        return (
          <span className={styles.dots}>
            {ofDay.slice(0, MAX_DOTS).map((entry) => (
              <span
                key={entry.id}
                className={styles.dot}
                data-status={entry.status}
                style={{ "--due-color": dueLook(entry).color } as CSSProperties}
              />
            ))}
            <span className={styles.srOnly}>
              {ofDay.length === 1 ? "1 entry" : `${ofDay.length} entries`}
            </span>
          </span>
        );
      }

      // One more fits in the place of the line that would only say "+1 more".
      const shown = ofDay.length <= BOARD_ROWS + 1 ? ofDay : ofDay.slice(0, BOARD_ROWS);

      return (
        <span className={styles.chips}>
          {shown.map((entry) => (
            <span
              key={entry.id}
              className={styles.chip}
              data-status={entry.status}
              style={{ "--due-color": dueLook(entry).color } as CSSProperties}
              title={shortTitle(entry)}
            >
              {shortTitle(entry)}
            </span>
          ))}
          {shown.length < ofDay.length && (
            <span className={styles.more}>+{ofDay.length - shown.length} more</span>
          )}
        </span>
      );
    },
    [byDate, view],
  );

  return (
    <Calendar
      className={view === "board" ? styles.board : styles.compact}
      layout={view === "board" ? "board" : "compact"}
      locale="en-IN"
      onMonthChange={(first) => onMonthChange(first.slice(0, 7))}
      // With one day at most: `single` says nothing when the chosen day is pressed again.
      selectionMode="multiple"
      dates={selectedDay === null ? [] : [selectedDay]}
      onDatesChange={(days) => onSelectDay(days.find((day) => day !== selectedDay) ?? null)}
      renderDay={renderDay}
      showOutsideDays={false}
      showToday
      weekStartsOn={0}
    />
  );
};

export default DueCalendar;
