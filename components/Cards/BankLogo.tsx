"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@mui/material";
import { findPopularBank } from "@/constants/popularBanks";

const BANK_BRAND: Record<string, { color: string; initials: string }> = {
  "HDFC Bank": { color: "#004C8F", initials: "HDFC" },
  "ICICI Bank": { color: "#F58220", initials: "ICICI" },
  "State Bank of India": { color: "#2D6DB5", initials: "SBI" },
  "Axis Bank": { color: "#97144D", initials: "AXIS" },
  "Kotak Mahindra Bank": { color: "#ED1C24", initials: "KOTAK" },
  "Punjab National Bank": { color: "#8B1A1A", initials: "PNB" },
  "Bank of Baroda": { color: "#F26522", initials: "BOB" },
  "Canara Bank": { color: "#005BAA", initials: "CAN" },
  "IndusInd Bank": { color: "#8B0000", initials: "IIB" },
  "Yes Bank": { color: "#004990", initials: "YES" },
  "IDFC FIRST Bank": { color: "#9D1B33", initials: "IDFC" },
  "Federal Bank": { color: "#003366", initials: "FED" },
  "Union Bank of India": { color: "#00529B", initials: "UBI" },
  "Indian Bank": { color: "#C8102E", initials: "IB" },
  "Central Bank of India": { color: "#003399", initials: "CBI" },
  Other: { color: "#6b7280", initials: "OTHER" },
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
  const brand = BANK_BRAND[bankName] ?? fallback(bankName);
  const fontSize = Math.max(8, Math.round(size * 0.34));
  const logoUrl = popular?.logoUrl && !imgError ? popular.logoUrl : undefined;

  useEffect(() => {
    setImgError(false);
  }, [bankName]);

  return (
    <Avatar
      src={logoUrl}
      alt=""
      slotProps={{
        img: {
          loading: "lazy",
          onError: () => setImgError(true),
          style: { objectFit: "contain", padding: 2 },
        },
      }}
      sx={{
        width: size,
        height: size,
        bgcolor: logoUrl ? "transparent" : brand.color,
        color: "#ffffff",
        fontSize,
        fontWeight: 700,
        letterSpacing: 0,
        "& img": { objectFit: "contain" },
      }}
      aria-hidden="true"
    >
      {brand.initials}
    </Avatar>
  );
};

export default BankLogo;
