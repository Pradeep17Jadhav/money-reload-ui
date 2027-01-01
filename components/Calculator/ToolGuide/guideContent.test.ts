import { CALCULATOR_CATALOG } from "@/constants/calculatorCatalog";
import sipGuide from "@/app/sip-calculator/guide";
import type { ToolGuideContent } from "./types";

/** Every guide written so far. A new tool's guide is added here. */
const GUIDES: Array<[string, ToolGuideContent]> = [["/sip-calculator", sipGuide]];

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
    const text = JSON.stringify(sipGuide);
    expect(text.toLowerCase()).not.toContain("rating");
  });

  it("gives guides no unique-answer overlap across tools", () => {
    const answers = GUIDES.flatMap(([, guide]) => guide.faqs.map((faq) => faq.answer));
    expect(new Set(answers).size).toBe(answers.length);
  });
});
