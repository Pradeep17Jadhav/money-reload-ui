import { pageMetadata } from "@/helpers/seo";
import CookiePolicyPage from "./CookiePolicyPage";

const title = "Cookies and Browser Storage | MoneyReload";
const description =
  "What MoneyReload and Google Analytics save in your browser, why, and how to clear or block it.";

export const metadata = pageMetadata({
  path: "/cookie-policy",
  title,
  description,
});

export default CookiePolicyPage;
