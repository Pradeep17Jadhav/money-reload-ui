import { CALCULATORS } from "@/constants/calculatorCatalog";
import type { CalculatorCategory } from "@/constants/calculatorCatalog";

type FooterColumn = {
  title: string;
  columnItems: { columnItemLabel: string; href: string }[];
};

/** Footer columns, each gathering a few catalog categories, so new calculators appear here too. */
const CALCULATOR_COLUMNS: { title: string; categories: CalculatorCategory[] }[] = [
  { title: "Investing & Saving", categories: ["Investing", "Saving"] },
  { title: "Retirement & Planning", categories: ["Retirement", "Planning"] },
  { title: "Loans, Tax & Salary", categories: ["Borrowing", "Tax & salary"] },
];

const titleCase = (name: string) =>
  name.replace(/(^|\s)([a-z])/g, (_, space: string, letter: string) => space + letter.toUpperCase());

const COMPANY: FooterColumn = {
  title: "Company",
  columnItems: [
    { columnItemLabel: "Blog", href: "/blog" },
    { columnItemLabel: "About Us", href: "/about-us" },
    { columnItemLabel: "Privacy Policy", href: "/privacy-policy" },
    { columnItemLabel: "Terms & Conditions", href: "/terms-and-conditions" },
    { columnItemLabel: "Legal & Regulatory", href: "/legal-and-regulatory" },
  ],
};

export const getFooterData = (): FooterColumn[] => [
  ...CALCULATOR_COLUMNS.map((column) => ({
    title: column.title,
    columnItems: CALCULATORS.filter((entry) => column.categories.includes(entry.category)).map(
      (entry) => ({ columnItemLabel: titleCase(entry.name), href: entry.path }),
    ),
  })),
  COMPANY,
];
