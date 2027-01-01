import type { Metadata } from "next";
import { pageMetadata } from "@/helpers/seo";
import RootPage from "./RootPage";

export default RootPage;

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "MoneyReload: SIP, Loan, FD and Tax Calculators",
  description: "Free calculators for SIP, loan EMI, mortgage, FD, RD, income tax and more. Estimates for planning, not financial advice.",
});
