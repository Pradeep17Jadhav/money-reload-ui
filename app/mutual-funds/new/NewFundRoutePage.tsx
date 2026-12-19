"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TextField from "@mui/material/TextField";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import DialogBanner from "@/components/Common/AppDialog/DialogBanner";
import { FormStack, WorkspacePage } from "@/components/Workspace";
import SchemePicker from "@/components/MutualFunds/SchemePicker";
import { parseField } from "@/components/Stocks/TransactionDialog/TransactionDialog";
import type { TransactionField } from "@/components/Stocks/TransactionDialog/TransactionDialog";
import { useAuth } from "@/contexts/authContext";
import { getAuthErrorCopy } from "@/helpers/apiErrors";
import { todayAsDateOnly } from "@/helpers/dates";
import { formatNav, formatUnits } from "@/sdk/finance/mutualFunds";
import { addFundPurchase, getSchemeNav } from "@/services/finance/mutualFunds";
import { PATHS } from "@/constants/path";
import type { SchemeMatch, SchemeNav } from "@/types/MutualFundTypes";

import shared from "@/components/Stocks/Stocks.module.css";

const MODES = [
  { value: "lump", label: "Lump sum" },
  { value: "sip", label: "SIP" },
];

const LUMP_FIELDS: TransactionField[] = [
  { name: "date", label: "Purchase date", kind: "date" },
  { name: "amount", label: "Amount invested (₹)", kind: "money" },
  {
    name: "units",
    label: "Units allotted",
    kind: "units",
    optional: true,
    helper:
      "From your statement. Left empty, worked out from the NAV of the date.",
  },
];

const SIP_FIELDS: TransactionField[] = [
  { name: "amount", label: "Monthly instalment (₹)", kind: "money" },
  { name: "startDate", label: "First instalment", kind: "date" },
  {
    name: "dayOfMonth",
    label: "Day of month",
    kind: "count",
    min: 1,
    max: 28,
    optional: true,
    helper: "Defaults to the first instalment's day",
  },
  {
    name: "endDate",
    label: "Last instalment",
    kind: "date",
    optional: true,
    helper: "Leave empty for a SIP that is still running",
  },
];

/**
 * `/mutual-funds/new`: add a fund bought as a lump sum or through a SIP. Each SIP instalment
 * up to today is recorded at the NAV of its date.
 */
const NewFundRoutePage = () => {
  const router = useRouter();
  const { authorisedRequest } = useAuth();
  const [scheme, setScheme] = useState<SchemeMatch | null>(null);
  const [mode, setMode] = useState("lump");
  const [raw, setRaw] = useState<Record<string, string>>({
    date: todayAsDateOnly(),
    startDate: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [nav, setNav] = useState<SchemeNav | null>(null);

  const fields = mode === "lump" ? LUMP_FIELDS : SIP_FIELDS;
  const navDate = mode === "lump" ? raw.date : raw.startDate;

  // Show the NAV the purchase will use, so the units are not a surprise.
  useEffect(() => {
    if (!scheme || !navDate || !/^\d{4}-\d{2}-\d{2}$/.test(navDate)) {
      setNav(null);
      return undefined;
    }
    let cancelled = false;
    getSchemeNav(authorisedRequest, scheme.schemeCode, navDate)
      .then((result) => {
        if (!cancelled) setNav(result);
      })
      .catch(() => {
        if (!cancelled) setNav(null);
      });
    return () => {
      cancelled = true;
    };
  }, [authorisedRequest, scheme, navDate]);

  const amountPaise = Number((raw.amount ?? "").replace(/,/g, "")) * 100;
  const estimatedUnits =
    nav?.nav && Number.isFinite(amountPaise) && amountPaise > 0
      ? amountPaise / 100 / nav.nav
      : null;

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    const values: Record<string, string | number | undefined> = {};
    if (!scheme) nextErrors.scheme = "Pick a fund.";
    for (const field of fields) {
      const parsed = parseField(field, raw[field.name] ?? "");
      if (parsed.error) nextErrors[field.name] = parsed.error;
      else values[field.name] = parsed.value;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !scheme) return;
    setBusy(true);
    setBanner(null);
    try {
      const result = await addFundPurchase(authorisedRequest, {
        schemeCode: scheme.schemeCode,
        ...(mode === "lump"
          ? {
              purchases: [
                {
                  date: String(values.date),
                  amount: Number(values.amount),
                  ...(values.units === undefined
                    ? {}
                    : { units: Number(values.units) }),
                },
              ],
            }
          : {
              sip: {
                amount: Number(values.amount),
                startDate: String(values.startDate),
                ...(values.endDate === undefined
                  ? {}
                  : { endDate: String(values.endDate) }),
                ...(values.dayOfMonth === undefined
                  ? {}
                  : { dayOfMonth: Number(values.dayOfMonth) }),
              },
            }),
      });
      router.push(`${PATHS.MUTUAL_FUNDS}/${result.holding.id}`);
    } catch (thrown) {
      setBanner(
        getAuthErrorCopy(thrown).banner ?? "The fund could not be added.",
      );
      setBusy(false);
    }
  };

  return (
    <RequireAuth>
      <WorkspacePage
        title="Add mutual fund"
        subtitle="Pick the fund and record what you invested. A fund you already hold gets the purchase added to it."
      >
        <section className={shared.panel}>
          <FormStack>
            <DialogBanner message={banner} />
            <SchemePicker
              value={scheme}
              onChange={setScheme}
              disabled={busy}
              {...(errors.scheme ? { error: errors.scheme } : {})}
            />
            <SegmentedTabs
              options={MODES}
              value={mode}
              onChange={setMode}
              align="start"
              ariaLabel="How you invested"
            />
            {fields.map((field) => (
              <TextField
                key={`${mode}-${field.name}`}
                label={
                  field.optional ? `${field.label} (optional)` : field.label
                }
                size="small"
                type={field.kind === "date" ? "date" : "text"}
                inputMode={field.kind === "date" ? undefined : "decimal"}
                value={raw[field.name] ?? ""}
                disabled={busy}
                onChange={(event) =>
                  setRaw((current) => ({
                    ...current,
                    [field.name]: event.target.value,
                  }))
                }
                error={Boolean(errors[field.name])}
                helperText={errors[field.name] ?? field.helper}
                slotProps={{
                  inputLabel:
                    field.kind === "date" ? { shrink: true } : undefined,
                  htmlInput: { "data-testid": `fund-field-${field.name}` },
                }}
              />
            ))}
            {scheme && nav ? (
              <p className={shared.muted} data-testid="fund-nav-hint">
                NAV {formatNav(nav.nav)}
                {nav.navDate ? ` on ${nav.navDate}` : ""}
                {estimatedUnits !== null && mode === "lump"
                  ? ` · about ${formatUnits(estimatedUnits)} units`
                  : ""}
                {` · taxed as ${nav.taxClass === "equity" ? "equity" : "debt/other (slab rate)"}`}
              </p>
            ) : null}
            <div className={shared.actions}>
              <button
                type="button"
                className={shared.secondaryButton}
                onClick={() => router.push(PATHS.MUTUAL_FUNDS)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className={shared.primaryButton}
                onClick={() => void submit()}
                disabled={busy}
                data-testid="fund-submit"
              >
                {busy ? "Saving…" : mode === "sip" ? "Add SIP" : "Add fund"}
              </button>
            </div>
          </FormStack>
        </section>
      </WorkspacePage>
    </RequireAuth>
  );
};

export default NewFundRoutePage;
