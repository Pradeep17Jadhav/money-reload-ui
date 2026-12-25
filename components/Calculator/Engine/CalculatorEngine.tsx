"use client";

import { ChangeEvent, useMemo, useRef } from "react";
import classnames from "classnames";
import Section from "@/components/Section/Section";
import Workbench from "@/components/Calculator/Workbench/Workbench";
import ViewResultsButton from "@/components/Calculator/ViewResultsButton/ViewResultsButton";
import InputElement from "@/components/Common/InputElement/InputElement";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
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
  ResultValue,
} from "./types";

import bannerStyles from "@/components/Summary/AmountBanner/AmountBanner.module.css";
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

const Figure = ({ item }: { item: ResultValue }) => {
  const { formatAmount } = useCurrency();
  return (
    <span
      className={classnames({
        [styles.gain]: item.tone === "gain",
        [styles.loss]: item.tone === "loss",
      })}
    >
      {formatValue(item.value, item.format, formatAmount)}
    </span>
  );
};

const ResultBanner = ({ result }: { result: CalcResult }) => {
  const { formatAmount, currency } = useCurrency();
  const { headline, stats } = result;
  const words =
    headline.format === "money" &&
    typeof headline.value === "number" &&
    headline.value > 0
      ? amountInWords(Math.round(headline.value), currency)
      : null;

  return (
    <div
      className={bannerStyles.banner}
      aria-live="polite"
      data-testid="result-banner"
    >
      <span className={bannerStyles.prefix}>{headline.label}</span>
      <div className={bannerStyles.amount}>
        <span>
          {formatValue(headline.value, headline.format, formatAmount)}
        </span>
      </div>
      {words && <div className={bannerStyles.caption}>{words}</div>}
      {!!stats?.length && (
        <dl className={bannerStyles.stats}>
          {stats.map((stat) => (
            <div key={stat.label} className={bannerStyles.stat}>
              <dt>{stat.label}</dt>
              <dd>{formatValue(stat.value, stat.format, formatAmount)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

const Results = ({ result }: { result: CalcResult }) => {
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
        <p
          className={classnames(styles.notice, {
            [styles.warning]: result.notice.tone === "warning",
          })}
          role={result.notice.tone === "warning" ? "alert" : "note"}
        >
          {result.notice.text}
        </p>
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
                    <div key={group.title} className={styles.block}>
                      <h3 className={styles.blockTitle}>{group.title}</h3>
                      <dl className={styles.rows}>
                        {group.rows.map((row) => (
                          <div key={row.label} className={styles.row}>
                            <dt>{row.label}</dt>
                            <dd>
                              <Figure item={row} />
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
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
        <p className={classnames(styles.notice, styles.warning)} role="alert">
          {outcome.error}
        </p>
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
