"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { SelectField } from "@/components/Elements";
import { PATHS } from "@/constants/path";
import { formatPaise } from "@/helpers/money";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import { getSalaries } from "@/services/finance/salaries";
import type { SalaryYear } from "@/types/SalaryTypes";

// It stands beside the saved calculations, and looks the same.
import select from "../SavedIncomeTaxCalculationsSelect/SavedIncomeTaxCalculationsSelect.module.css";

type Props = {
  /** The year in the calculator now. */
  selected: string | null;
  /** Why the last pick could not be used. */
  error: string | null;
  onImport: (salary: SalaryYear) => void;
};

/**
 * Fills the calculator from a saved salary: every job of the year, with its changes and bonuses.
 * `?salary=2026-27` picks that year by itself, which is how the salary page links here.
 */
const SalaryImportSelect = ({ selected, error, onImport }: Props) => {
  const { data, isLoading, error: loadError } = useCachedRequest("salaries", getSalaries);
  const years = data?.years;

  const hasReadLink = useRef(false);
  useEffect(() => {
    if (!years || hasReadLink.current) return;
    hasReadLink.current = true;
    const wanted = new URLSearchParams(window.location.search).get("salary");
    const linked = years.find(({ financialYear }) => financialYear === wanted);
    if (linked) onImport(linked);
  }, [onImport, years]);

  return (
    <div className={select.container} data-testid="salary-import">
      <label className={select.label} htmlFor="salary-import">
        Import Your Salary
      </label>
      <SelectField
        id="salary-import"
        aria-label="Import Your Salary"
        className={select.select}
        disabled={isLoading || !years?.length}
        error={Boolean(error)}
        helperText={
          error ??
          (years?.length === 0 ? (
            <>
              No salary saved. <Link href={PATHS.SALARY}>Add your salary</Link>
            </>
          ) : undefined)
        }
        placeholder={
          isLoading
            ? "Loading your salary"
            : loadError && !data
              ? "Could not load your salary"
              : "Pick a financial year"
        }
        value={selected ?? ""}
        onValueChange={(financialYear) => {
          const picked = years?.find((year) => year.financialYear === financialYear);
          if (picked) onImport(picked);
        }}
        options={(years ?? []).map(({ financialYear, year }) => ({
          value: financialYear,
          label: `${financialYear}: ${formatPaise(year.gross + year.bonus)}`,
        }))}
      />
    </div>
  );
};

export default SalaryImportSelect;
