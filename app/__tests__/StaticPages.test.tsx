import type { ReactElement } from "react";
import { screen } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import AboutUsPage from "@/app/about-us/page";
import PrivacyPolicyPage from "@/app/privacy-policy/page";
import TermsPage from "@/app/terms-and-conditions/page";
import LegalPage from "@/app/legal-and-regulatory/page";
import CookiePolicyPage from "@/app/cookie-policy/page";
import CopyrightPage from "@/app/copyright/page";
import { NAVIGATION_PAGES } from "@/constants/path";
import { getFooterData } from "@/components/Footer/helpers";
import pagesMeta from "@/pages-meta.json";

type StaticPageCase = {
  name: string;
  Page: () => ReactElement | Promise<ReactElement>;
  heading: RegExp;
  content: RegExp;
};

const staticPages: StaticPageCase[] = [
  {
    name: "About us",
    Page: AboutUsPage,
    heading: /about us/i,
    content: /MoneyReload was founded in 2025/i,
  },
  {
    name: "Privacy policy",
    Page: PrivacyPolicyPage,
    heading: /your choices and rights/i,
    content: /most records stay in our database, marked as deleted/i,
  },
  {
    name: "Terms and conditions",
    Page: TermsPage,
    heading: /results are estimates, not advice/i,
    content: /results are not guaranteed/i,
  },
  {
    name: "Legal and regulatory",
    Page: LegalPage,
    heading: /not a regulated service/i,
    content: /gives no financial, investment, trading, tax or legal advice, free or paid/i,
  },
  {
    name: "Cookies",
    Page: CookiePolicyPage,
    heading: /cookies set by google analytics/i,
    content: /MoneyReload itself sets no cookies/i,
  },
  {
    name: "Copyright",
    Page: CopyrightPage,
    heading: /ask us to change or remove something/i,
    content: /no need to start a legal process/i,
  },
];

describe("static information pages", () => {
  it.each(staticPages)(
    "$name page renders its own heading and content",
    async ({ Page, heading, content }) => {
      await renderPageWithProviders(Page);

      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
      expect(screen.getByText(content)).toBeInTheDocument();
    }
  );

  it("lists every general page in the footer and the sitemap", () => {
    const footerPaths = getFooterData().flatMap((column) =>
      column.columnItems.map((item) => item.href.replace(/^[.]/, ""))
    );

    for (const { to } of NAVIGATION_PAGES.filter((page) => page.group === "General")) {
      expect(footerPaths).toContain(to);
      if (to !== "/blog") expect(Object.keys(pagesMeta)).toContain(to);
    }
  });
});
