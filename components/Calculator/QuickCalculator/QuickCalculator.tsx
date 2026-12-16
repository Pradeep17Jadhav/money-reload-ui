"use client";

import { ChangeEvent, useCallback, useMemo, useRef, useState } from "react";
import Section from "@/components/Section/Section";
import Workbench from "@/components/Calculator/Workbench/Workbench";
import ViewResultsButton from "@/components/Calculator/ViewResultsButton/ViewResultsButton";
import InputElement from "@/components/Common/InputElement/InputElement";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import ToggleRow from "@/components/Common/ToggleRow/ToggleRow";
import { getDefinition } from "./definitions";
import type { CalculatorId } from "./definitions";
import QuickResults from "./QuickResults";
import {
  allowsDecimal,
  isVisible,
  parseValues,
  run,
  sanitiseInput,
  tidyAmount,
  toRaw,
} from "./engine";
import type { RawValues } from "./engine";
import type { ChoiceField, NumberField, ToggleField } from "./types";

import styles from "./QuickCalculator.module.css";

type Props = {
  /** Which definition to render. A string, so a server page can pass it. */
  id: CalculatorId;
};

type NumberInputProps = {
  field: NumberField;
  raw: string;
  onChange: (key: string, text: string) => void;
};

const NumberInput = ({ field, raw, onChange }: NumberInputProps) => {
  const value = parseFloat(raw);
  const handleChange = useCallback(
    (event?: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, next?: string) => {
      const text = sanitiseInput(event?.target.value ?? next ?? "", allowsDecimal(field));
      const parsed = parseFloat(text);
      onChange(field.key, parsed > field.max ? String(field.max) : text);
    },
    [field, onChange],
  );

  const log = field.logScale && field.min > 0;
  return (
    <InputElement
      value={field.format === "amount" ? (raw === "" ? "" : value) : raw}
      label={field.label}
      placeholder={field.placeholder ?? ""}
      isPrice={field.format === "amount"}
      isROI={field.format === "percent"}
      hint={field.hint}
      min={log ? Math.log(field.min) : field.min}
      max={log ? Math.log(field.max) : field.max}
      step={log ? 0.01 : field.step}
      getScale={log ? (position) => tidyAmount(Math.exp(position)) : undefined}
      getInverseScale={log ? (amount) => Math.log(Math.max(amount, field.min)) : undefined}
      buttonsData={field.chips}
      isActiveShortcutButton={(chip) => value === chip}
      selectShortcutButton={(chip) => () => onChange(field.key, String(chip))}
      handleChange={handleChange}
    />
  );
};

const ChoiceInput = ({
  field,
  raw,
  onChange,
}: {
  field: ChoiceField;
  raw: string;
  onChange: (key: string, text: string) => void;
}) => (
  <div className={styles.choice}>
    <span className={styles.choiceLabel}>{field.label}</span>
    <SegmentedTabs
      ariaLabel={field.label}
      align="start"
      fullWidth
      value={raw}
      onChange={(next) => onChange(field.key, next)}
      options={field.options.map((option) => ({
        label: option.label,
        value: String(option.value),
      }))}
    />
    {field.hint && <span className={styles.choiceHint}>{field.hint}</span>}
  </div>
);

const ToggleInput = ({
  field,
  raw,
  onChange,
}: {
  field: ToggleField;
  raw: string;
  onChange: (key: string, text: string) => void;
}) => (
  <ToggleRow
    label={field.label}
    description={field.description}
    checked={raw === "1"}
    onChange={() => onChange(field.key, raw === "1" ? "0" : "1")}
  />
);

/**
 * Renders any quick-calculator definition: the form on the left of the workbench, live
 * results on the right. Results recompute on every change; nothing is submitted.
 */
const QuickCalculator = ({ id }: Props) => {
  const definition = getDefinition(id);
  const resultRef = useRef<HTMLDivElement>(null);
  const [raw, setRaw] = useState<RawValues>(() => toRaw(definition.defaults));

  const handleChange = useCallback((key: string, text: string) => {
    setRaw((current) => ({ ...current, [key]: text }));
  }, []);

  const values = useMemo(() => parseValues(raw), [raw]);
  const outcome = useMemo(() => run(definition, raw), [definition, raw]);

  const inputs = (
    <Section title={definition.formTitle}>
      {definition.fields
        .filter((field) => isVisible(field, values))
        .map((field) => {
          const text = raw[field.key] ?? "";
          if (field.kind === "number") {
            return <NumberInput key={field.key} field={field} raw={text} onChange={handleChange} />;
          }
          if (field.kind === "choice") {
            return <ChoiceInput key={field.key} field={field} raw={text} onChange={handleChange} />;
          }
          return <ToggleInput key={field.key} field={field} raw={text} onChange={handleChange} />;
        })}
      <ViewResultsButton
        onClick={() => resultRef.current?.scrollIntoView({ behavior: "smooth" })}
        disabled={!outcome.ok}
      />
    </Section>
  );

  return (
    <div className={styles.container} data-testid={`quick-calculator-${id}`}>
      <Workbench
        inputs={inputs}
        results={<QuickResults outcome={outcome} ref={resultRef} id={id} />}
      />
    </div>
  );
};

export default QuickCalculator;
