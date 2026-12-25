export type PopularBank = {
  name: string;
  slug: string;
  domain: string;
  /** The accent colour of the logo. The card faces and the initials avatar both use it. */
  color: string;
  /** `null` when the logo service has none; its placeholder globe would be shown instead. */
  logoUrl: string | null;
};

/**
 * A small catalogue of popular banks. Logos are fetched from Google's favicon
 * service for the bank's official domain, which returns the real brand favicon.
 * The UI falls back to a coloured initial avatar when the image fails to load.
 */
export const POPULAR_BANKS: PopularBank[] = [
  { name: "State Bank of India", slug: "sbi", domain: "sbi.co.in", color: "#0099cc", logoUrl: "https://www.google.com/s2/favicons?domain=onlinesbi.sbi&sz=64" },
  { name: "HDFC Bank", slug: "hdfc", domain: "hdfcbank.com", color: "#004c8f", logoUrl: "https://www.google.com/s2/favicons?domain=hdfcbank.com&sz=64" },
  { name: "ICICI Bank", slug: "icici", domain: "icicibank.com", color: "#b02a30", logoUrl: "https://www.google.com/s2/favicons?domain=icicibank.com&sz=64" },
  { name: "Axis Bank", slug: "axis", domain: "axisbank.com", color: "#97144d", logoUrl: "https://www.google.com/s2/favicons?domain=axisbank.com&sz=64" },
  { name: "Kotak Mahindra Bank", slug: "kotak", domain: "kotak.com", color: "#ed1c24", logoUrl: "https://www.google.com/s2/favicons?domain=kotak.com&sz=64" },
  { name: "Punjab National Bank", slug: "pnb", domain: "pnbindia.in", color: "#a20a3a", logoUrl: null },
  { name: "Bank of Baroda", slug: "bob", domain: "bankofbaroda.in", color: "#f15a29", logoUrl: "https://www.google.com/s2/favicons?domain=bankofbaroda.in&sz=64" },
  { name: "Canara Bank", slug: "canara", domain: "canarabank.com", color: "#0091da", logoUrl: "https://www.google.com/s2/favicons?domain=canarabank.com&sz=64" },
  { name: "Union Bank of India", slug: "union", domain: "unionbankofindia.co.in", color: "#0054a6", logoUrl: null },
  { name: "IDBI Bank", slug: "idbi", domain: "idbibank.in", color: "#00705c", logoUrl: "https://www.google.com/s2/favicons?domain=idbibank.in&sz=64" },
  { name: "Yes Bank", slug: "yes", domain: "yesbank.in", color: "#e5194b", logoUrl: "https://www.google.com/s2/favicons?domain=yesbank.in&sz=64" },
  { name: "IndusInd Bank", slug: "indusind", domain: "indusind.com", color: "#98272a", logoUrl: "https://www.google.com/s2/favicons?domain=indusind.com&sz=64" },
  { name: "Federal Bank", slug: "federal", domain: "federalbank.co.in", color: "#003366", logoUrl: null },
  { name: "IDFC First Bank", slug: "idfc", domain: "idfcfirstbank.com", color: "#9c1b31", logoUrl: "https://www.google.com/s2/favicons?domain=idfcfirstbank.com&sz=64" },
  { name: "Bandhan Bank", slug: "bandhan", domain: "bandhanbank.com", color: "#e31e24", logoUrl: null },
  { name: "RBL Bank", slug: "rbl", domain: "rblbank.com", color: "#0a5bd8", logoUrl: "https://www.google.com/s2/favicons?domain=rblbank.com&sz=64" },
  { name: "Bank of India", slug: "boi", domain: "bankofindia.co.in", color: "#e0561f", logoUrl: "https://www.google.com/s2/favicons?domain=bankofindia.bank.in&sz=64" },
  { name: "Indian Bank", slug: "indian", domain: "indianbank.in", color: "#1e4598", logoUrl: null },
  { name: "Central Bank of India", slug: "central", domain: "centralbankofindia.co.in", color: "#00529b", logoUrl: null },
  { name: "UCO Bank", slug: "uco", domain: "ucobank.com", color: "#0093dd", logoUrl: "https://www.google.com/s2/favicons?domain=ucobank.com&sz=64" },
];

/** "HDFC", "hdfc bank" and "HDFC Bank Ltd" are all typed by hand for the same bank. */
const bankKey = (name: string): string =>
  name
    .toLowerCase()
    .replace(/\b(bank|limited|ltd)\b/g, " ")
    .replace(/[^a-z]+/g, " ")
    .trim();

export const findPopularBank = (name: string): PopularBank | undefined => {
  const exact = POPULAR_BANKS.find(
    (bank) => bank.name.toLowerCase() === name.trim().toLowerCase(),
  );

  if (exact) {
    return exact;
  }

  const key = bankKey(name);

  return key
    ? POPULAR_BANKS.find((bank) => bank.slug === key || bankKey(bank.name) === key)
    : undefined;
};
