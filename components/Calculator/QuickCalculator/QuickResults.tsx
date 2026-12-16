"use client";

import { Ref } from "react";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import Section from "@/components/Section/Section";
import SummaryBlock from "@/components/Summary/SummaryBlock/SummaryBlock";
import SummaryItem from "@/components/Summary/SummaryItem/SummaryItem";
import AmountBanner from "@/components/Summary/AmountBanner/AmountBanner";
import ProgressChart from "@/components/Charts/ProgressChart";
import SeriesChart from "@/components/Calculator/Growth/SeriesChart";
import ScheduleTable from "@/components/Calculator/Growth/ScheduleTable";
import { useCurrency } from "@/contexts/currency";
import { formatValue } from "./engine";
import type { CalcOutcome, Figure } from "./types";

import styles from "./QuickCalculator.module.css";

type Props = {
  id: string;
  outcome: CalcOutcome;
  ref?: Ref<HTMLDivElement>;
};

const PART_COLORS = ["var(--chart-2)", "var(--chart-1)", "var(--chart-3)", "var(--chart-4)"];

/**
 * A quick calculator's answer: the headline figure, then a breakdown donut with the
 * details beside a chart, then the year-by-year table, each only when the result has it.
 */
const QuickResults = ({ id, outcome, ref }: Props) => {
  const { formatAmount } = useCurrency();
  const show = (figure: Figure) => formatValue(figure.value, figure.format, formatAmount);

  if (!outcome.ok) {
    return (
      <div className={styles.results} ref={ref}>
        <div className={styles.problem} role="status">
          <ErrorOutlineRoundedIcon aria-hidden="true" />
          <p>{outcome.message}</p>
        </div>
      </div>
    );
  }

  const { headline, stats, breakdown, details, chart, table, notes } = outcome.result;

  const detailBlocks = details?.length ? (
    <div className={styles.blocks}>
      {details.map((block) => (
        <SummaryBlock key={block.title} title={block.title}>
          {block.items.map((item) => (
            <SummaryItem
              key={item.label}
              left={item.label}
              right={show(item)}
              profit={item.tone === "profit"}
              loss={item.tone === "loss"}
            />
          ))}
        </SummaryBlock>
      ))}
    </div>
  ) : null;

  return (
    <div className={styles.results}>
      <AmountBanner
        ref={ref}
        amount={headline.value}
        prefix={headline.label}
        display={headline.format === "amount" ? undefined : show(headline)}
        caption={headline.caption}
        stats={stats?.map((stat) => ({ label: stat.label, value: show(stat) }))}
      />

      {!!notes?.length && (
        <ul className={styles.notes}>
          {notes.map((note) => (
            <li key={note}>
              <InfoOutlinedIcon fontSize="small" aria-hidden="true" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      )}

      {(breakdown || detailBlocks || chart) && (
        <div className={styles.panels}>
          {(breakdown || detailBlocks) && (
            <Section
              title={breakdown?.title ?? "Details"}
              subtitle={breakdown?.subtitle}
              autoHeight
              className={styles.summaryCard}
            >
              {breakdown && (
                <ProgressChart
                  show
                  id={`quick-${id}`}
                  centerLabel={breakdown.centerLabel}
                  barsData={breakdown.parts.map((part, index) => ({
                    label: part.label,
                    value: Math.max(0, part.value),
                    fill: part.color ?? PART_COLORS[index % PART_COLORS.length],
                  }))}
                />
              )}
              {detailBlocks}
            </Section>
          )}

          {chart && chart.rows.length > 0 && (
            <Section title={chart.title} subtitle={chart.subtitle} autoHeight>
              <SeriesChart
                rows={chart.rows}
                xKey={chart.xKey}
                series={chart.series}
                stacked={chart.stacked}
              />
            </Section>
          )}
        </div>
      )}

      {table && table.rows.length > 0 && (
        <Section title={table.title} subtitle={table.subtitle} autoHeight>
          <ScheduleTable<Record<string, number>>
            rows={table.rows}
            periodLabel={table.periodLabel ?? "Year"}
            period={(row) => `Year ${row[table.periodKey]}`}
            rowKey={(row, index) => row[table.periodKey] ?? index}
            columns={table.columns.map((column) => ({
              key: column.key,
              label: column.label,
              tone: column.tone,
              render: (row) => formatValue(row[column.key], column.format, formatAmount),
            }))}
          />
        </Section>
      )}
    </div>
  );
};

export default QuickResults;
