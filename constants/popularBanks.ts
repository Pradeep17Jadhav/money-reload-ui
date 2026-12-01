export type PopularBank = {
  name: string;
  slug: string;
  color: string;
  logoUrl: string;
};

/**
 * A small catalogue of popular banks. Logos are served from the Simple Icons CDN
 * (https://cdn.simpleicons.org) where a slug exists; the UI falls back to a
 * coloured initial avatar when the image fails to load.
 */
export const POPULAR_BANKS: PopularBank[] = [
  { name: "State Bank of India", slug: "statebankofindia", color: "#1a4b8c", logoUrl: "https://cdn.simpleicons.org/sbi/1a4b8c" },
  { name: "HDFC Bank", slug: "hdfcbank", color: "#004c8f", logoUrl: "https://cdn.simpleicons.org/hdfcbank/004c8f" },
  { name: "ICICI Bank", slug: "icicibank", color: "#b02a30", logoUrl: "https://cdn.simpleicons.org/icicibank/b02a30" },
  { name: "Axis Bank", slug: "axisbank", color: "#97144d", logoUrl: "https://cdn.simpleicons.org/axisbank/97144d" },
  { name: "Kotak Mahindra Bank", slug: "kotak", color: "#ed1c24", logoUrl: "https://cdn.simpleicons.org/kotak/ed1c24" },
  { name: "Punjab National Bank", slug: "pnb", color: "#8b1a1a", logoUrl: "https://cdn.simpleicons.org/pnb/8b1a1a" },
  { name: "Bank of Baroda", slug: "bankofbaroda", color: "#ea5b0c", logoUrl: "https://cdn.simpleicons.org/bankofbaroda/ea5b0c" },
  { name: "Canara Bank", slug: "canarabank", color: "#005baa", logoUrl: "https://cdn.simpleicons.org/canarabank/005baa" },
  { name: "Union Bank of India", slug: "unionbank", color: "#f37021", logoUrl: "https://cdn.simpleicons.org/unionbank/f37021" },
  { name: "IDBI Bank", slug: "idbi", color: "#00529b", logoUrl: "https://cdn.simpleicons.org/idbi/00529b" },
  { name: "Yes Bank", slug: "yesbank", color: "#00539f", logoUrl: "https://cdn.simpleicons.org/yesbank/00539f" },
  { name: "IndusInd Bank", slug: "indusind", color: "#800000", logoUrl: "https://cdn.simpleicons.org/indusind/800000" },
  { name: "Federal Bank", slug: "federalbank", color: "#003366", logoUrl: "https://cdn.simpleicons.org/federalbank/003366" },
  { name: "IDFC First Bank", slug: "idfcfirst", color: "#9c1b31", logoUrl: "https://cdn.simpleicons.org/idfcfirst/9c1b31" },
  { name: "Bandhan Bank", slug: "bandhan", color: "#e31e24", logoUrl: "https://cdn.simpleicons.org/bandhan/e31e24" },
  { name: "RBL Bank", slug: "rbl", color: "#1d4e89", logoUrl: "https://cdn.simpleicons.org/rbl/1d4e89" },
  { name: "Bank of India", slug: "bankofindia", color: "#00529b", logoUrl: "https://cdn.simpleicons.org/bankofindia/00529b" },
  { name: "Indian Bank", slug: "indianbank", color: "#003366", logoUrl: "https://cdn.simpleicons.org/indianbank/003366" },
  { name: "Central Bank of India", slug: "centralbank", color: "#00529b", logoUrl: "https://cdn.simpleicons.org/centralbank/00529b" },
  { name: "UCO Bank", slug: "ucobank", color: "#003366", logoUrl: "https://cdn.simpleicons.org/ucobank/003366" },
];

export const findPopularBank = (name: string) =>
  POPULAR_BANKS.find((bank) => bank.name.toLowerCase() === name.toLowerCase());
