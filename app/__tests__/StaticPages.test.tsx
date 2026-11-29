import type { ReactElement } from "react";
import { screen } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import AboutUsPage from "@/app/about-us/page";
import PrivacyPolicyPage from "@/app/privacy-policy/page";
import TermsPage from "@/app/terms-and-conditions/page";
import LegalPage from "@/app/legal-and-regulatory/page";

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
    heading: /data protection/i,
    content: /committed to safeguarding the privacy of our users/i,
  },
  {
    name: "Terms and conditions",
    Page: TermsPage,
    heading: /calculators disclaimer/i,
    content: /results are not guaranteed/i,
  },
  {
    name: "Legal and regulatory",
    Page: LegalPage,
    heading: /regulatory oversight/i,
    content: /not subject to financial regulatory oversight/i,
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
});
