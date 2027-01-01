import { pageMetadata } from "@/helpers/seo";
import CalculatorsPage from "./CalculatorsPage";

const title = "Free Finance Calculators: SIP, EMI, FD, Tax | MoneyReload";
const description =
  "Free finance calculators for SIP, EMI, FD, RD, mortgage, income tax, GST, gratuity, PPF, NPS and more. Estimates only, no advice.";

export const metadata = pageMetadata({
  path: "/calculators",
  title,
  description,
});

export default CalculatorsPage;
