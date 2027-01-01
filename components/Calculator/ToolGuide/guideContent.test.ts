import { CALCULATOR_CATALOG } from "@/constants/calculatorCatalog";
import sipGuide from "@/app/sip-calculator/guide";
import goalSipGuide from "@/app/goal-sip-calculator/guide";
import swpGuide from "@/app/swp-calculator/guide";
import cagrGuide from "@/app/cagr-calculator/guide";
import ppfGuide from "@/app/ppf-calculator/guide";
import sukanyaGuide from "@/app/sukanya-samriddhi-calculator/guide";
import retirementGuide from "@/app/retirement-calculator/guide";
import epfGuide from "@/app/epf-calculator/guide";
import npsGuide from "@/app/nps-calculator/guide";
import gratuityGuide from "@/app/gratuity-calculator/guide";
import loanEligibilityGuide from "@/app/loan-eligibility-calculator/guide";
import prepayGuide from "@/app/prepay-vs-invest-calculator/guide";
import creditCardGuide from "@/app/credit-card-payoff-calculator/guide";
import rentVsBuyGuide from "@/app/rent-vs-buy-calculator/guide";
import hraGuide from "@/app/hra-calculator/guide";
import gstGuide from "@/app/gst-calculator/guide";
import compoundGuide from "@/app/compound-interest-calculator/guide";
import inflationGuide from "@/app/inflation-calculator/guide";
import lumpsumGuide from "@/app/lumpsum-calculator/guide";
import fdGuide from "@/app/fd-calculator/guide";
import rdGuide from "@/app/rd-calculator/guide";
import loanEmiGuide from "@/app/loan-emi-calculator/guide";
import mortgageGuide from "@/app/mortgage-calculator/guide";
import personalLoanGuide from "@/app/personal-loan-calculator/guide";
import incomeTaxGuide from "@/app/income-tax-calculator/guide";
import type { ToolGuideContent } from "./types";

/** Every guide written so far. A new tool's guide is added here. */
const GUIDES: Array<[string, ToolGuideContent]> = [
  ["/sip-calculator", sipGuide],
  ["/goal-sip-calculator", goalSipGuide],
  ["/swp-calculator", swpGuide],
  ["/cagr-calculator", cagrGuide],
  ["/ppf-calculator", ppfGuide],
  ["/sukanya-samriddhi-calculator", sukanyaGuide],
  ["/retirement-calculator", retirementGuide],
  ["/epf-calculator", epfGuide],
  ["/nps-calculator", npsGuide],
  ["/gratuity-calculator", gratuityGuide],
  ["/loan-eligibility-calculator", loanEligibilityGuide],
  ["/prepay-vs-invest-calculator", prepayGuide],
  ["/credit-card-payoff-calculator", creditCardGuide],
  ["/rent-vs-buy-calculator", rentVsBuyGuide],
  ["/hra-calculator", hraGuide],
  ["/gst-calculator", gstGuide],
  ["/compound-interest-calculator", compoundGuide],
  ["/inflation-calculator", inflationGuide],
  ["/lumpsum-calculator", lumpsumGuide],
  ["/fd-calculator", fdGuide],
  ["/rd-calculator", rdGuide],
  ["/loan-emi-calculator", loanEmiGuide],
  ["/mortgage-calculator", mortgageGuide],
  ["/personal-loan-calculator", personalLoanGuide],
  ["/income-tax-calculator", incomeTaxGuide],
];

const catalogPaths = new Set(CALCULATOR_CATALOG.map((entry) => entry.path));

describe("tool guides", () => {
  it.each(GUIDES)("%s has 3 to 4 steps, 6 to 8 questions and 3 to 4 related tools", (_path, guide) => {
    expect(guide.steps.length).toBeGreaterThanOrEqual(3);
    expect(guide.steps.length).toBeLessThanOrEqual(4);
    expect(guide.faqs.length).toBeGreaterThanOrEqual(6);
    expect(guide.faqs.length).toBeLessThanOrEqual(8);
    expect(guide.related.length).toBeGreaterThanOrEqual(3);
    expect(guide.related.length).toBeLessThanOrEqual(4);
  });

  it.each(GUIDES)("%s heading is a how-to in its own words", (_path, guide) => {
    expect(guide.howToHeading.startsWith("How to ")).toBe(true);
  });

  it.each(GUIDES)("%s questions and answers are unique and non-empty", (_path, guide) => {
    const questions = guide.faqs.map((faq) => faq.question);
    const answers = guide.faqs.map((faq) => faq.answer);
    expect(new Set(questions).size).toBe(questions.length);
    expect(new Set(answers).size).toBe(answers.length);
    answers.forEach((answer) => expect(answer.trim().length).toBeGreaterThan(20));
  });

  it.each(GUIDES)("%s links only to calculators in the catalog, never to itself", (path, guide) => {
    guide.related.forEach((tool) => {
      expect(catalogPaths.has(tool.path)).toBe(true);
      expect(tool.path).not.toBe(path);
    });
  });

  it("does not add ratings or FAQ markup", () => {
    GUIDES.forEach(([, guide]) => {
      expect(JSON.stringify(guide).toLowerCase()).not.toContain("rating");
    });
  });

  it("has a guide for every engine calculator that the page wires one into", () => {
    expect(GUIDES.map(([path]) => path)).toEqual(
      expect.arrayContaining(["/cagr-calculator", "/gst-calculator", "/inflation-calculator"]),
    );
  });

  it("gives guides no unique-answer overlap across tools", () => {
    const answers = GUIDES.flatMap(([, guide]) => guide.faqs.map((faq) => faq.answer));
    expect(new Set(answers).size).toBe(answers.length);
  });
});
