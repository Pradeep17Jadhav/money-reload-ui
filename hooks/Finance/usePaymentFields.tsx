"use client";

import { useMemo } from "react";
import BankLogo from "@/components/Cards/BankLogo";
import { buildExpenseFields } from "@/components/Expenses/ExpenseConfig";
import { useCachedList } from "@/hooks/Finance/useCachedList";
import { listBanks, listCards } from "@/services/finance/records";
import type { Bank, Card } from "@/types/FinanceTypes";
import type { FieldConfig } from "@/types/RecordFormTypes";

/**
 * The named fields of the expense form, with the user's accounts and cards as choices, for a dialog
 * that records one payment. The date is when the money left the account.
 */
export const usePaymentFields = (names: readonly string[]) => {
  const { items: bankAccounts } = useCachedList<Bank>("banks", (request) =>
    listBanks(request, { limit: 100 }),
  );
  const { items: cards } = useCachedList<Card>("cards", (request) => listCards(request, { limit: 100 }));
  const upiCardIds = useMemo(
    () => new Set(cards.filter((card) => card.cardType === "credit" && card.upiEnabled).map((card) => card.id)),
    [cards],
  );
  const key = names.join();
  const fields: FieldConfig[] = useMemo(() => {
    const wanted = key.split(",");
    const bankById = new Map(bankAccounts.map((bank) => [bank.id, bank]));

    return buildExpenseFields(
      bankAccounts.map((bank) => ({ value: bank.id, label: `${bank.name} •••• ${bank.accountLast4}` })),
      cards.map((card) => ({ value: card.id, label: `${card.title} •••• ${card.last4} (${card.cardType})` })),
      (value) => (
        <BankLogo bankName={bankById.get(value)?.name ?? cards.find((card) => card.id === value)?.bankName ?? ""} size={18} />
      ),
      cards,
    )
      .filter((field) => wanted.includes(field.name))
      .map((field) => (field.name === "date" ? { ...field, label: "paid on" } : field));
  }, [bankAccounts, cards, key]);

  return { fields, upiCardIds };
};
