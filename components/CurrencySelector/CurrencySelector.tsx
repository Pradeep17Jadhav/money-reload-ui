"use client";

import { Avatar, SelectField } from "@/components/Elements";
import { Currency, useCurrency } from "@/contexts/currency";

import styles from "./CurrencySelector.module.css";

const flagImageMap: Record<Currency, string> = {
  AUD: "/images/flags/aud.png",
  CAD: "/images/flags/cad.png",
  CHF: "/images/flags/chf.png",
  CNY: "/images/flags/cny.png",
  EUR: "/images/flags/eur.png",
  GBP: "/images/flags/gbp.png",
  HKD: "/images/flags/hkd.png",
  INR: "/images/flags/inr.png",
  JPY: "/images/flags/jpy.png",
  SGD: "/images/flags/sgd.png",
  USD: "/images/flags/usd.png",
};

const CURRENCY_OPTIONS = (Object.keys(flagImageMap) as Currency[]).map(
  (currency) => ({
    value: currency,
    textValue: currency,
    label: (
      <span className={styles.option}>
        <Avatar src={flagImageMap[currency]} alt="" size={22} />
        {currency}
      </span>
    ),
  }),
);

const CurrencySelector = () => {
  const { setCurrency, currency } = useCurrency();

  return (
    <SelectField
      aria-label="Currency"
      className={styles.select}
      value={currency}
      onValueChange={(value) => setCurrency(value as Currency)}
      menuMaxHeight={360}
      options={CURRENCY_OPTIONS}
    />
  );
};

export default CurrencySelector;
