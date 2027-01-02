import type { ReactNode } from "react";
import BanknotesIcon from "uireload/icons/BanknotesOutlined";
import BankIcon from "uireload/icons/BankOutlined";
import CreditCardIcon from "uireload/icons/CreditCardOutlined";
import FlagIcon from "uireload/icons/FlagOutlined";
import PiggyBankIcon from "uireload/icons/PiggyBankOutlined";
import BankLogo from "@/components/Cards/BankLogo";
import type { DialogPreviewProps } from "@/components/Common/AppDialog/DialogPreview";
import { tagLook } from "@/components/Common/TagChip/tagLook";
import { parseTagKey, tagLabel } from "@/constants/tags";
import { labelForEnumValue } from "@/constants/records";
import { formatDateOnly, isDateOnly } from "@/helpers/dates";
import { formatPaise, validateMoneyInput } from "@/helpers/money";
import { ordinal } from "@/sdk/finance/recurring";
import type { FormValues } from "@/types/RecordFormTypes";

/** What the head of a record's form shows, worked out from what is typed so far. */
type Preview = (values: FormValues, bankName?: string) => DialogPreviewProps;

const text = (values: FormValues, name: string): string => String(values[name] ?? "").trim();

const money = (values: FormValues, name: string): string =>
  formatPaise(validateMoneyInput(text(values, name), { allowZero: true }).paise ?? 0);

const label = (values: FormValues, name: string): string | undefined =>
  text(values, name) ? labelForEnumValue(text(values, name)) : undefined;

/** The dates that are filled in. */
const dates = (values: FormValues, names: [name: string, label: string][]) =>
  names
    .filter(([name]) => isDateOnly(text(values, name)))
    .map(([name, title]) => ({ label: title, value: formatDateOnly(text(values, name)) }));

const lines = (...parts: (string | undefined | false)[]): string =>
  parts.filter(Boolean).join(" · ");

const logoOr = (bankName: string | undefined, icon: ReactNode): ReactNode =>
  bankName ? <BankLogo bankName={bankName} size={30} /> : icon;

const tagParts = (values: FormValues) => {
  const { tagId, subtagId } = parseTagKey(text(values, "tag"));

  return [tagId, subtagId] as const;
};

export const expensePreview: Preview = (values) => {
  const { tagId, subtagId } = parseTagKey(text(values, "tag"));
  const { icon: Icon, label: tag } = tagLook(tagId, subtagId);

  return {
    icon: <Icon size="1.25rem" aria-hidden={true} />,
    title: text(values, "title") || "New expense",
    subtitle: lines(tag ?? undefined, label(values, "paymentMode")),
    amount: money(values, "amount"),
    facts: dates(values, [["date", "Spent on"]]),
  };
};

export const incomePreview: Preview = (values) => ({
  icon: <BanknotesIcon size="1.5rem" aria-hidden={true} />,
  title: text(values, "source") || "New income",
  subtitle: lines(tagLabel(...tagParts(values)) ?? undefined, label(values, "paymentMode")),
  amount: money(values, "amount"),
  facts: dates(values, [["date", "Received on"]]),
});

export const loanPreview: Preview = (values, bankName) => ({
  icon: logoOr(bankName, <BankIcon size="1.5rem" aria-hidden={true} />),
  title: text(values, "title") || "New loan",
  subtitle: lines(
    label(values, "loanType"),
    text(values, "interestRate") !== "" && `${text(values, "interestRate")}%`,
  ),
  amount: money(values, "principal"),
  facts: dates(values, [
    ["startDate", "Starts"],
    ["endDate", "Ends"],
  ]),
});

export const goalPreview: Preview = (values) => ({
  icon: <FlagIcon size="1.5rem" aria-hidden={true} />,
  isApart: true,
  title: text(values, "title") || "New goal",
  subtitle: tagLabel(...tagParts(values)) ?? undefined,
  amount: money(values, "targetAmount"),
  facts: [
    { label: "Saved so far", value: money(values, "currentAmount") },
    ...dates(values, [["targetDate", "Target date"]]),
  ],
});

export const depositPreview: Preview = (values, bankName) => {
  const isMonthly = text(values, "type") === "rd" || text(values, "type") === "sip";

  return {
    icon: logoOr(bankName, <PiggyBankIcon size="1.5rem" aria-hidden={true} />),
    title: text(values, "title") || "New deposit",
    subtitle: lines(
      isMonthly && "Every month",
      text(values, "rate") !== "" && `${text(values, "rate")}% a year`,
    ),
    amount: money(values, isMonthly ? "monthlyAmount" : "amount"),
    facts: dates(values, [
      ["startDate", "Starts"],
      ["endDate", "Matures"],
    ]),
  };
};

export const cardPreview: Preview = (values, bankName) => {
  const day = (name: string): string | null => {
    const value = Number(text(values, name));

    return Number.isInteger(value) && value >= 1 && value <= 31 ? ordinal(value) : null;
  };
  const isCredit = text(values, "cardType") === "credit";
  const billed = isCredit && day("billGenerationDay");
  const due = isCredit && day("billDueDay");

  return {
    icon: logoOr(bankName, <CreditCardIcon size="1.5rem" aria-hidden={true} />),
    title: text(values, "title") || "New card",
    subtitle: lines(bankName, isCredit ? "Credit card" : "Debit card"),
    amount: `•••• ${text(values, "last4") || "0000"}`,
    facts: [
      ...(billed ? [{ label: "Bill comes on", value: `the ${billed}` }] : []),
      ...(due ? [{ label: "Payment due on", value: `the ${due}` }] : []),
    ],
  };
};
