export type PopularBank = {
  name: string;
  slug: string;
  domain: string;
  color: string;
  logoUrl: string;
};

/**
 * A small catalogue of popular banks. Logos are fetched from Google's favicon
 * service for the bank's official domain, which returns the real brand favicon.
 * The UI falls back to a coloured initial avatar when the image fails to load.
 */
export const POPULAR_BANKS: PopularBank[] = [
  { name: "State Bank of India", slug: "sbi", domain: "sbi.co.in", color: "#1a4b8c", logoUrl: "https://www.google.com/s2/favicons?domain=sbi.co.in&sz=64" },
  { name: "HDFC Bank", slug: "hdfc", domain: "hdfcbank.com", color: "#004c8f", logoUrl: "https://www.google.com/s2/favicons?domain=hdfcbank.com&sz=64" },
  { name: "ICICI Bank", slug: "icici", domain: "icicibank.com", color: "#b02a30", logoUrl: "https://www.google.com/s2/favicons?domain=icicibank.com&sz=64" },
  { name: "Axis Bank", slug: "axis", domain: "axisbank.com", color: "#97144d", logoUrl: "https://www.google.com/s2/favicons?domain=axisbank.com&sz=64" },
  { name: "Kotak Mahindra Bank", slug: "kotak", domain: "kotak.com", color: "#ed1c24", logoUrl: "https://www.google.com/s2/favicons?domain=kotak.com&sz=64" },
  { name: "Punjab National Bank", slug: "pnb", domain: "pnbindia.in", color: "#8b1a1a", logoUrl: "https://www.google.com/s2/favicons?domain=pnbindia.in&sz=64" },
  { name: "Bank of Baroda", slug: "bob", domain: "bankofbaroda.in", color: "#ea5b0c", logoUrl: "https://www.google.com/s2/favicons?domain=bankofbaroda.in&sz=64" },
  { name: "Canara Bank", slug: "canara", domain: "canarabank.com", color: "#005baa", logoUrl: "https://www.google.com/s2/favicons?domain=canarabank.com&sz=64" },
  { name: "Union Bank of India", slug: "union", domain: "unionbankofindia.co.in", color: "#f37021", logoUrl: "https://www.google.com/s2/favicons?domain=unionbankofindia.co.in&sz=64" },
  { name: "IDBI Bank", slug: "idbi", domain: "idbibank.in", color: "#00529b", logoUrl: "https://www.google.com/s2/favicons?domain=idbibank.in&sz=64" },
  { name: "Yes Bank", slug: "yes", domain: "yesbank.in", color: "#00539f", logoUrl: "https://www.google.com/s2/favicons?domain=yesbank.in&sz=64" },
  { name: "IndusInd Bank", slug: "indusind", domain: "indusind.com", color: "#800000", logoUrl: "https://www.google.com/s2/favicons?domain=indusind.com&sz=64" },
  { name: "Federal Bank", slug: "federal", domain: "federalbank.co.in", color: "#003366", logoUrl: "https://www.google.com/s2/favicons?domain=federalbank.co.in&sz=64" },
  { name: "IDFC First Bank", slug: "idfc", domain: "idfcfirstbank.com", color: "#9c1b31", logoUrl: "https://www.google.com/s2/favicons?domain=idfcfirstbank.com&sz=64" },
  { name: "Bandhan Bank", slug: "bandhan", domain: "bandhanbank.com", color: "#e31e24", logoUrl: "https://www.google.com/s2/favicons?domain=bandhanbank.com&sz=64" },
  { name: "RBL Bank", slug: "rbl", domain: "rblbank.com", color: "#1d4e89", logoUrl: "https://www.google.com/s2/favicons?domain=rblbank.com&sz=64" },
  { name: "Bank of India", slug: "boi", domain: "bankofindia.co.in", color: "#00529b", logoUrl: "https://www.google.com/s2/favicons?domain=bankofindia.co.in&sz=64" },
  { name: "Indian Bank", slug: "indian", domain: "indianbank.in", color: "#003366", logoUrl: "https://www.google.com/s2/favicons?domain=indianbank.in&sz=64" },
  { name: "Central Bank of India", slug: "central", domain: "centralbankofindia.co.in", color: "#00529b", logoUrl: "https://www.google.com/s2/favicons?domain=centralbankofindia.co.in&sz=64" },
  { name: "UCO Bank", slug: "uco", domain: "ucobank.com", color: "#003366", logoUrl: "https://www.google.com/s2/favicons?domain=ucobank.com&sz=64" },
];

export const findPopularBank = (name: string) =>
  POPULAR_BANKS.find((bank) => bank.name.toLowerCase() === name.toLowerCase());
