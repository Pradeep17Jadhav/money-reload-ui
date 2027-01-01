import type { Metadata } from "next";
import InvestmentsPage from "@/app/investments/InvestmentsPage";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default InvestmentsPage;