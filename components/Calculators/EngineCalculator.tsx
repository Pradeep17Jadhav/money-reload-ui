"use client";

import Button from "@mui/material/Button";
import CalculatorEngine from "@/components/Calculator/Engine/CalculatorEngine";
import { useCurrency } from "@/contexts/currency";
import { ENGINE_CALCULATORS } from "./registry";

import styles from "./EngineCalculator.module.css";

type Props = {
  id: string;
  /** The calculator models an Indian scheme or tax rule, in rupees. */
  indiaOnly?: boolean;
};

/** The client half of an engine calculator page: looks the definition up by id. */
const EngineCalculator = ({ id, indiaOnly = false }: Props) => {
  const { isINR, setCurrency } = useCurrency();
  const definition = ENGINE_CALCULATORS[id];
  if (!definition) return null;

  return (
    <>
      {indiaOnly && !isINR && (
        <div className={styles.currencyNote} role="note">
          <span>
            This calculator follows Indian rules and limits, which are set in
            rupees.
          </span>
          <Button
            size="small"
            variant="contained"
            onClick={() => setCurrency("INR")}
          >
            Switch to ₹ INR
          </Button>
        </div>
      )}
      <CalculatorEngine definition={definition} />
    </>
  );
};

export default EngineCalculator;
