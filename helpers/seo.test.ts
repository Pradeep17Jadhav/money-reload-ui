import type { Metadata } from "next";
import { SITE_URL } from "@/constants/site";
import { breadcrumbJsonLd, pageAddress, toolJsonLd } from "@/helpers/seo";
import { metadata as home } from "@/app/page";
import { metadata as sip } from "@/app/sip-calculator/page";
import { metadata as lumpsum } from "@/app/lumpsum-calculator/page";
import { metadata as fd } from "@/app/fd-calculator/page";
import { metadata as rd } from "@/app/rd-calculator/page";
import { metadata as loanEmi } from "@/app/loan-emi-calculator/page";
import { metadata as mortgage } from "@/app/mortgage-calculator/page";
import { metadata as personalLoan } from "@/app/personal-loan-calculator/page";
import { metadata as incomeTax } from "@/app/income-tax-calculator/page";
import { metadata as cagr } from "@/app/cagr-calculator/page";
import { metadata as compound } from "@/app/compound-interest-calculator/page";
import { metadata as creditCard } from "@/app/credit-card-payoff-calculator/page";
import { metadata as epf } from "@/app/epf-calculator/page";
import { metadata as gratuity } from "@/app/gratuity-calculator/page";
import { metadata as gst } from "@/app/gst-calculator/page";
import { metadata as hra } from "@/app/hra-calculator/page";
import { metadata as inflation } from "@/app/inflation-calculator/page";
import { metadata as loanEligibility } from "@/app/loan-eligibility-calculator/page";
import { metadata as nps } from "@/app/nps-calculator/page";
import { metadata as ppf } from "@/app/ppf-calculator/page";
import { metadata as prepay } from "@/app/prepay-vs-invest-calculator/page";
import { metadata as rentVsBuy } from "@/app/rent-vs-buy-calculator/page";
import { metadata as retirement } from "@/app/retirement-calculator/page";
import { metadata as sukanya } from "@/app/sukanya-samriddhi-calculator/page";
import { metadata as swp } from "@/app/swp-calculator/page";
import { metadata as goalSip } from "@/app/goal-sip-calculator/page";
import { metadata as calculators } from "@/app/calculators/page";
import { metadata as aboutUs } from "@/app/about-us/page";
import { metadata as blog } from "@/app/blog/page";
import { metadata as privacy } from "@/app/privacy-policy/page";
import { metadata as terms } from "@/app/terms-and-conditions/page";
import { metadata as cookies } from "@/app/cookie-policy/page";
import { metadata as copyright } from "@/app/copyright/page";
import { metadata as legal } from "@/app/legal-and-regulatory/page";

/** Every public address with its metadata, as the sitemap lists them. */
const PUBLIC_PAGES: Array<[string, Metadata]> = [
  ["/", home],
  ["/sip-calculator", sip],
  ["/lumpsum-calculator", lumpsum],
  ["/fd-calculator", fd],
  ["/rd-calculator", rd],
  ["/loan-emi-calculator", loanEmi],
  ["/mortgage-calculator", mortgage],
  ["/personal-loan-calculator", personalLoan],
  ["/income-tax-calculator", incomeTax],
  ["/cagr-calculator", cagr],
  ["/compound-interest-calculator", compound],
  ["/credit-card-payoff-calculator", creditCard],
  ["/epf-calculator", epf],
  ["/gratuity-calculator", gratuity],
  ["/gst-calculator", gst],
  ["/hra-calculator", hra],
  ["/inflation-calculator", inflation],
  ["/loan-eligibility-calculator", loanEligibility],
  ["/nps-calculator", nps],
  ["/ppf-calculator", ppf],
  ["/prepay-vs-invest-calculator", prepay],
  ["/rent-vs-buy-calculator", rentVsBuy],
  ["/retirement-calculator", retirement],
  ["/sukanya-samriddhi-calculator", sukanya],
  ["/swp-calculator", swp],
  ["/goal-sip-calculator", goalSip],
  ["/calculators", calculators],
  ["/about-us", aboutUs],
  ["/blog", blog],
  ["/privacy-policy", privacy],
  ["/terms-and-conditions", terms],
  ["/cookie-policy", cookies],
  ["/copyright", copyright],
  ["/legal-and-regulatory", legal],
];

const text = (value: unknown): string => (typeof value === "string" ? value : "");

describe("public page metadata", () => {
  it.each(PUBLIC_PAGES)("%s has a title of at most 60 characters with the site name", (_path, meta) => {
    const title = text(meta.title);
    expect(title).not.toBe("");
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).toContain("MoneyReload");
  });

  it.each(PUBLIC_PAGES)("%s has a description between 50 and 200 characters", (_path, meta) => {
    const description = text(meta.description);
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(200);
  });

  it("gives every public page a unique title and a unique description", () => {
    const titles = PUBLIC_PAGES.map(([, meta]) => text(meta.title));
    const descriptions = PUBLIC_PAGES.map(([, meta]) => text(meta.description));
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it.each(PUBLIC_PAGES)("%s canonical link is the one address form, on the site", (path, meta) => {
    const canonical = meta.alternates?.canonical;
    expect(canonical).toBe(pageAddress(path));
    expect(String(canonical).endsWith("/")).toBe(true);
    expect(`${SITE_URL}${canonical}`).toMatch(/^https:\/\/[^/]+\/.*$/);
  });

  it.each(PUBLIC_PAGES)("%s has Open Graph and a share image", (_path, meta) => {
    expect(meta.openGraph).toMatchObject({
      title: meta.title,
      description: meta.description,
      images: [`${SITE_URL}/thumbnail.webp`],
    });
  });

  it("does not repeat the homepage canonical on other pages", () => {
    const canonicals = PUBLIC_PAGES.filter(([path]) => path !== "/").map(
      ([, meta]) => meta.alternates?.canonical,
    );
    expect(canonicals).not.toContain("/");
  });
});

describe("structured data", () => {
  it("describes a tool as a free WebApplication, without ratings", () => {
    const data = toolJsonLd({
      path: "/sip-calculator",
      name: "SIP Calculator",
      description: "Calculate SIP returns.",
    });
    expect(data["@type"]).toBe("WebApplication");
    expect(data.url).toBe(`${SITE_URL}/sip-calculator/`);
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("review");
  });

  it("lists breadcrumbs from the home page in order", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Calculators", path: "/calculators" },
      { name: "SIP Calculator", path: "/sip-calculator" },
    ]);
    expect(data.itemListElement.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(data.itemListElement[2].item).toBe(`${SITE_URL}/sip-calculator/`);
  });
});
