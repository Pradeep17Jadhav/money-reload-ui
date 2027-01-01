import { pageMetadata } from "@/helpers/seo";
import CopyrightPage from "./CopyrightPage";

const title = "Copyright and Removal Requests | MoneyReload";
const description =
  "Who owns the content, names and logos on MoneyReload, and how to ask us to change or remove something.";

export const metadata = pageMetadata({
  path: "/copyright",
  title,
  description,
});

export default CopyrightPage;
