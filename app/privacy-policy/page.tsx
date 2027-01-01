import { pageMetadata } from "@/helpers/seo";
import PrivacyPolicyPage from "./PrivacyPolicyPage";

const title = "Privacy Policy | MoneyReload";
const description =
  "What MoneyReload stores about you, why, which other companies are involved, and how to see, correct or erase your data.";

export const metadata = pageMetadata({
  path: "/privacy-policy",
  title,
  description,
});

export default PrivacyPolicyPage;
