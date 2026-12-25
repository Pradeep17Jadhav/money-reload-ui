"use client";

import { useCallback, useMemo } from "react";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import type { AuthedRequest } from "@/services/finance/records";
import { getIncomeTaxCalculationsByIds } from "@/services/incomeTax/calculations";
import { projectIncomeTaxScenario } from "@/components/IncomeTax/helpers/incomeTaxScenario";
import type { IncomeTaxScenarioProjection } from "@/components/IncomeTax/helpers/incomeTaxScenario";
import type { Budget } from "@/types/ConfigTypes";
import type { Income } from "@/types/FinanceTypes";

/**
 * An income's figures, whichever kind of income it is.
 *
 * A hand-recorded income answers from itself; an imported one answers from the saved scenario it
 * points at. Handing every caller the same shape is what stops the difference leaking into
 * screens that only want to draw a table.
 */
export type ResolvedIncome = {
  /**
   * Integer paise, or `null` when the scenario — or the budget behind it — could not be read.
   * Never zero: a zero is a claim the income was worth nothing.
   */
  amount: number | null;
  /** Integer paise, or `null` on an imported income whose scenario could not be read. */
  taxPaid: number | null;
  /** The scenario's year, for showing which year an imported figure belongs to. */
  scenarioLabel: string | null;
  isImported: boolean;
};

export type ImportedIncomeFigures = {
  figuresFor: (income: Income) => ResolvedIncome;
  isResolving: boolean;
  /** Imported incomes whose figures could not be read at all. */
  unresolved: number;
};

/** Whether this income reads its figures from a saved scenario. */
export const isImportedIncome = (income: Income): boolean =>
  typeof income.incomeTaxCalculationId === "string" && income.incomeTaxCalculationId.length > 0;

/**
 * Resolves every imported income on a page, in one request.
 *
 * One for the scenarios the rows point at. Doing it lazily and only when there is something to
 * resolve means a page of ordinary incomes costs nothing extra.
 *
 * The figures are **not** read at the row's own month the way a loan instalment is — an income
 * carries no instalment schedule. It is the scenario's own figures, which are fixed at the year
 * the scenario was saved for.
 */
export const useImportedIncomeFigures = (
  incomes: Income[],
  budgets: Budget[],
  reloadToken = 0
): ImportedIncomeFigures => {
  const importedOnes = useMemo(() => incomes.filter(isImportedIncome), [incomes]);

  /**
   * The scenario ids on this page, as a comma-joined string.
   *
   * A string rather than the array itself, so the request repeats when the *set* changes and not
   * every time a caller hands over a new array holding the same ones.
   */
  const scenarioKey = useMemo(
    () =>
      [...new Set(importedOnes.map((income) => income.incomeTaxCalculationId as string))]
        .sort()
        .join(","),
    [importedOnes]
  );

  const load = useCallback(
    (request: AuthedRequest) =>
      getIncomeTaxCalculationsByIds(request, scenarioKey.split(",")),
    [scenarioKey]
  );
  const { data: scenarios, error, isLoading: isResolving } = useCachedRequest(
    scenarioKey.length === 0 ? null : `incomeTaxCalculations::${scenarioKey}`,
    load,
    reloadToken
  );

  const { resolved, unresolved } = useMemo(() => {
    const resolved: Record<string, ResolvedIncome> = {};

    // A failed read must not blank out the incomes that carry their own figures; only the
    // imported ones lose theirs.
    if (scenarios === null) {
      return { resolved, unresolved: error === null ? 0 : importedOnes.length };
    }

    let missing = 0;

    for (const income of importedOnes) {
      const scenario = scenarios[income.incomeTaxCalculationId as string];
      const projection: IncomeTaxScenarioProjection | null = scenario
        ? projectIncomeTaxScenario(scenario, budgets)
        : null;

      // A scenario that is gone, or one whose budget is no longer in the config, cannot be
      // valued. Counted rather than silently dropped, so a screen can say so instead of
      // showing a dash and letting the user guess.
      if (!projection) {
        missing += 1;
        continue;
      }

      resolved[income.id] = {
        amount: projection.annualIncome,
        taxPaid: projection.tax,
        scenarioLabel: `AY ${projection.assessmentYear}`,
        isImported: true,
      };
    }

    return { resolved, unresolved: missing };
  }, [budgets, error, importedOnes, scenarios]);

  const figuresFor = useCallback(
    (income: Income): ResolvedIncome => {
      const fromScenario = resolved[income.id];

      if (fromScenario) {
        return fromScenario;
      }

      return {
        amount: income.amount,
        taxPaid: income.taxPaid,
        scenarioLabel: null,
        isImported: isImportedIncome(income),
      };
    },
    [resolved]
  );

  return { figuresFor, isResolving, unresolved };
};