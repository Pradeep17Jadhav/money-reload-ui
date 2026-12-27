"use client";

import type React from "react";
import BankLogo from "@/components/Cards/BankLogo";
import { Tooltip } from "uireload";
import BankIcon from "uireload/icons/BankOutlined";
import BoltIcon from "uireload/icons/BoltOutlined";
import CarIcon from "uireload/icons/CarOutlined";
import CashOutlinedIcon from "uireload/icons/CashOutlined";
import CreditCardIcon from "uireload/icons/CreditCardOutlined";
import FlightIcon from "uireload/icons/FlightOutlined";
import GiftIcon from "uireload/icons/GiftOutlined";
import HandCoinIcon from "uireload/icons/HandCoinOutlined";
import HandHeartIcon from "uireload/icons/HandHeartOutlined";
import HomeIcon from "uireload/icons/HomeOutlined";
import MedicalKitIcon from "uireload/icons/MedicalKitOutlined";
import MovieIcon from "uireload/icons/MovieOutlined";
import PiggyBankIcon from "uireload/icons/PiggyBankOutlined";
import ReceiptIcon from "uireload/icons/ReceiptOutlined";
import ReceiptLongIcon from "uireload/icons/ReceiptLongOutlined";
import RestaurantIcon from "uireload/icons/RestaurantOutlined";
import SchoolIcon from "uireload/icons/SchoolOutlined";
import ShieldIcon from "uireload/icons/ShieldOutlined";
import ShoppingBagIcon from "uireload/icons/ShoppingBagOutlined";
import WalletIcon from "uireload/icons/WalletOutlined";
import styles from "./ExpenseSource.module.css";

/**
 * Where an expense's money came from: a bank account, a credit or debit card, or cash.
 *
 * `none` for an expense that names no account, which draws nothing rather than a placeholder.
 */
export type ExpenseSource =
  | { kind: "bank"; bankName: string; tooltip: string }
  | { kind: "card"; bankName: string; tooltip: string }
  | { kind: "cash"; tooltip: string }
  | { kind: "none" };

type Props = {
  source: ExpenseSource;
};

/** Both avatars share one size, so the title column lines up whatever the source. */
const SIZE = 28;

/**
 * The avatar for an expense's source: the bank's logo for an account, the issuing bank's logo for
 * a card, and a cash icon for cash. The details are in a tooltip on hover.
 */
const ExpenseSourceAvatar = ({ source }: Props) => {
  if (source.kind === "none") {
    return null;
  }

  if (source.kind === "cash") {
    return (
      <Tooltip label={source.tooltip}>
        <span className={styles.cash} aria-label={source.tooltip}>
          <CashOutlinedIcon size="1rem" aria-hidden="true" />
        </span>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={source.tooltip}>
      <span className={styles.logo} aria-label={source.tooltip}>
        <BankLogo bankName={source.bankName} size={SIZE} />
      </span>
    </Tooltip>
  );
};

export default ExpenseSourceAvatar;

type CategoryIcon = (props: { size?: "1rem" | "1.25rem"; "aria-hidden"?: boolean }) => React.ReactNode;

/** One icon per expense category, so a row says what it was for at a glance. */
export const CATEGORY_ICONS: Record<string, CategoryIcon> = {
  food: RestaurantIcon,
  transport: CarIcon,
  housing: HomeIcon,
  utilities: BoltIcon,
  healthcare: MedicalKitIcon,
  education: SchoolIcon,
  shopping: ShoppingBagIcon,
  entertainment: MovieIcon,
  travel: FlightIcon,
  insurance: ShieldIcon,
  investment: PiggyBankIcon,
  loan_repayment: HandCoinIcon,
  credit_card_bill: CreditCardIcon,
  installment: ReceiptLongIcon,
  gift: GiftIcon,
  donation: HandHeartIcon,
  fees: ReceiptIcon,
  taxes: BankIcon,
  other: WalletIcon,
};

/** A category's icon with its name, shown in the category column. */
export const CategoryTag = ({ category, label }: { category: string; label: string }) => {
  const Icon = CATEGORY_ICONS[category];

  return (
    <Tooltip label={label}>
      <span className={styles.category} aria-label={label}>
        {Icon ? <Icon size="1rem" aria-hidden={true} /> : null}
        <span>{label}</span>
      </span>
    </Tooltip>
  );
};

/** A title cell with the source avatar in front of it. */
export const SourcedTitle = ({ source, children }: { source: ExpenseSource; children: React.ReactNode }) => (
  <div className={styles.titleCell}>
    <ExpenseSourceAvatar source={source} />
    <div className={styles.titleText}>{children}</div>
  </div>
);
