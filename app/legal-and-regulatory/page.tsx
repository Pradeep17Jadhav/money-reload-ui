import { pageMetadata } from "@/helpers/seo";
import LegalRegulatoryPage from "./LegalRegulatoryPage";

const title = "Legal and Disclaimer | MoneyReload";
const description =
  "MoneyReload gives estimates, not financial, tax or legal advice, and is not a registered or regulated financial service.";

export const metadata = pageMetadata({
  path: "/legal-and-regulatory",
  title,
  description,
});

export default LegalRegulatoryPage;
