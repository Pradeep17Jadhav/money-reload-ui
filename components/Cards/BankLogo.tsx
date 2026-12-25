"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/Elements";
import { findPopularBank } from "@/constants/popularBanks";

/** Short names where the first letters of the words would not be recognised. */
const BANK_INITIALS: Record<string, string> = {
  sbi: "SBI",
  hdfc: "HDFC",
  icici: "ICICI",
  axis: "AXIS",
  kotak: "KOTAK",
  pnb: "PNB",
  bob: "BOB",
  canara: "CAN",
  indusind: "IIB",
  yes: "YES",
  idfc: "IDFC",
  federal: "FED",
  union: "UBI",
  central: "CBI",
};

const fallback = (bankName: string): { color: string; initials: string } => {
  const trimmed = bankName.trim();
  if (trimmed.length === 0) {
    return { color: "#6b7280", initials: "BK" };
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  const initials = words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  return { color: "#6b7280", initials: initials || trimmed.slice(0, 2).toUpperCase() };
};

type Props = {
  bankName: string;
  size?: number;
};

const BankLogo = ({ bankName, size = 24 }: Props) => {
  const [imgError, setImgError] = useState(false);
  const popular = findPopularBank(bankName);
  const unbranded = fallback(bankName);
  const brand = {
    color: popular?.color ?? unbranded.color,
    initials: (popular && BANK_INITIALS[popular.slug]) ?? unbranded.initials,
  };
  const fontSize = Math.max(8, Math.round(size * 0.34));
  const logoUrl = popular?.logoUrl && !imgError ? popular.logoUrl : undefined;

  useEffect(() => {
    setImgError(false);
  }, [bankName]);

  return (
    <Avatar
      src={logoUrl}
      alt=""
      size={size}
      fit="contain"
      slotProps={{
        img: {
          loading: "lazy",
          onError: () => setImgError(true),
          style: { padding: 2 },
        },
      }}
      style={{
        backgroundColor: logoUrl ? "transparent" : brand.color,
        color: "#ffffff",
        fontSize,
        fontWeight: 700,
        letterSpacing: 0,
      }}
      aria-hidden="true"
    >
      {brand.initials}
    </Avatar>
  );
};

export default BankLogo;
