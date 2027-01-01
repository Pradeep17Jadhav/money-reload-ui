import { pageMetadata } from "@/helpers/seo";
import BlogsListPage from "./BlogListPage/BlogsListPage";

const title = "Personal Finance Guides | MoneyReload";
const description =
  "Plain guides on loans, savings, taxes, insurance and investing. Information only, not financial advice.";

export const metadata = pageMetadata({
  path: "/blog",
  title,
  description,
});

export default BlogsListPage;
