"use client";

import { ChangeEvent, useMemo, useRef } from "react";
import { Alert } from "uireload";
import Section from "@/components/Section/Section";
import Workbench from "@/components/Calculator/Workbench/Workbench";
import ViewResultsButton from "@/components/Calculator/ViewResultsButton/ViewResultsButton";
import InputElement from "@/components/Common/InputElement/InputElement";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import AmountBanner from "@/components/Summary/AmountBanner/AmountBanner";
import SummaryList from "@/components/Summary/SummaryList/SummaryList";
import ProgressChart, { BarData } from "@/components/Charts/ProgressChart";
import { amountInWords } from "@/helpers/words";
import { useCurrency } from "@/contexts/currency";
import ScheduleChart from "./ScheduleChart";
import ScheduleTable from "./ScheduleTable";
import { formatValue } from "./format";
import { useFieldValues } from "./useFieldValues";
import type {
  CalcResult,
  CalculatorDefinition,
  FieldDef,
  FieldValues,
  NumberField,
} from "./types";

import styles from "./CalculatorEngine.module.css";

const PART_COLOURS = [
  "var(--chart-2)",
  "var(--chart-1)",
  "var(--chart-3)",
  "var(--chart-4)",
];

const isVisible = (field: FieldDef, values: FieldValues) =>
  !field.showWhen || values[field.showWhen.key] === field.showWhen.equals;

const parseNumber = (raw: string): number => {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const value = parseFloat(cleaned);
  return Number.isFinite(value) ? value : 0;
};

const NumberInput = ({
  field,
  value,
  onChange,
}: {
  field: NumberField;
  value: number;
  onChange: (value: number) => void;
}) => (
  <InputElement
    value={value}
    label={field.label}
    placeholder={field.label}
    min={field.min}
    max={field.max}
    step={field.step}
    isPrice={field.unit === "money"}
    isROI={field.unit === "percent"}
    hint={field.hint}
    buttonsData={field.chips}
    isActiveShortcutButton={(chip) => chip === value}
    selectShortcutButton={(chip) => () => onChange(chip)}
    handleChange={(
      event?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      next?: string,
    ) => {
      const raw = next ?? event?.target.value ?? "";
      const parsed = parseNumber(raw);
      onChange(Math.min(parsed, field.max * 100));
    }}
  />
);

const TONES = { gain: "success", loss: "danger" } as const;

const ResultBanner = ({ result }: { result: CalcResult }) => {
  const { formatAmount, currency } = useCurrency();
  const { headline, stats } = result;

  return (
    <AmountBanner
      testId="result-banner"
      prefix={headline.label}
      display={formatValue(headline.value, headline.format, formatAmount)}
      caption={
        headline.format === "money" &&
        typeof headline.value === "number" &&
        headline.value > 0
          ? amountInWords(Math.round(headline.value), currency)
          : undefined
      }
      stats={stats?.map((stat) => ({
        label: stat.label,
        value: formatValue(stat.value, stat.format, formatAmount),
      }))}
    />
  );
};

const Results = ({ result }: { result: CalcResult }) => {
  const { formatAmount } = useCurrency();
  const barsData: BarData[] = useMemo(
    () =>
      (result.breakdown?.parts ?? []).map((part, index) => ({
        label: part.label,
        value: Math.max(0, part.value),
        fill: PART_COLOURS[index % PART_COLOURS.length],
      })),
    [result.breakdown],
  );
  const hasSummary = !!result.breakdown || !!result.details?.length;

  return (
    <div className={styles.results}>
      <ResultBanner result={result} />

      {result.notice && (
        <Alert
          urgency={result.notice.tone === "warning" ? "assertive" : "polite"}
          tone={result.notice.tone === "warning" ? "warning" : "info"}
        >
          {result.notice.text}
        </Alert>
      )}

      {(hasSummary || result.chart) && (
        <div className={styles.panels}>
          {hasSummary && (
            <Section
              title={result.breakdown?.title ?? "Summary"}
              autoHeight
              className={styles.summaryCard}
            >
              {result.breakdown && (
                <ProgressChart
                  id="engine-breakdown"
                  barsData={barsData}
                  centerLabel={result.breakdown.centerLabel}
                />
              )}
              {!!result.details?.length && (
                <div className={styles.blocks}>
                  {result.details.map((group) => (
                    <SummaryList
                      key={group.title}
                      title={group.title}
                      entries={group.rows.map((row) => ({
                        label: row.label,
                        value: formatValue(row.value, row.format, formatAmount),
                        tone: row.tone && TONES[row.tone],
                      }))}
                    />
                  ))}
                </div>
              )}
            </Section>
          )}
          {result.chart && (
            <Section
              title={result.chart.title}
              subtitle={result.chart.description}
              autoHeight
            >
              <ScheduleChart spec={result.chart} />
            </Section>
          )}
        </div>
      )}

      {result.table && (
        <Section title={result.table.title} autoHeight>
          <ScheduleTable spec={result.table} />
        </Section>
      )}
    </div>
  );
};

type Props = {
  definition: CalculatorDefinition;
};

/** Renders any declarative calculator: its inputs on the left, its answer on the right. */
const CalculatorEngine = ({ definition }: Props) => {
  const { values, setValue, fields } = useFieldValues(definition.fields);
  const { formatAmount } = useCurrency();
  const resultsRef = useRef<HTMLDivElement>(null);
  const outcome = useMemo(
    () => definition.compute(values),
    [definition, values],
  );

  const inputs = (
    <Section
      title={definition.inputsTitle}
      subtitle={definition.inputsSubtitle}
    >
      <div className={styles.fields}>
        {fields
          .filter((field) => isVisible(field, values))
          .map((field) => {
            if (field.kind === "number") {
              return (
                <NumberInput
                  key={field.key}
                  field={field}
                  value={Number(values[field.key]) || 0}
                  onChange={(next) => setValue(field.key, next)}
                />
              );
            }
            if (field.kind === "toggle") {
              return (
                <ToggleRow
                  key={field.key}
                  label={field.label}
                  description={field.description}
                  checked={Boolean(values[field.key])}
                  onChange={() => setValue(field.key, !values[field.key])}
                />
              );
            }
            return (
              <div key={field.key} className={styles.choice}>
                <span className={styles.choiceLabel}>{field.label}</span>
                <SegmentedTabs
                  options={field.options}
                  value={String(values[field.key])}
                  onChange={(next) => setValue(field.key, next)}
                  fullWidth
                  ariaLabel={field.label}
                />
                {field.hint && (
                  <span className={styles.choiceHint}>{field.hint}</span>
                )}
              </div>
            );
          })}
      </div>
      <ViewResultsButton
        disabled={"error" in outcome}
        headline={
          "error" in outcome
            ? undefined
            : formatValue(
                outcome.headline.value,
                outcome.headline.format,
                formatAmount,
              )
        }
        onClick={() =>
          resultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      />
    </Section>
  );

  const results =
    "error" in outcome ? (
      <div className={styles.results}>
        <Alert tone="warning" urgency="assertive">
          {outcome.error}
        </Alert>
      </div>
    ) : (
      <Results result={outcome} />
    );

  return (
    <Workbench
      inputs={inputs}
      results={
        <div ref={resultsRef} className={styles.resultsAnchor}>
          {results}
        </div>
      }
      testId={`calculator-${definition.id}`}
    />
  );
};

export default CalculatorEngine;
