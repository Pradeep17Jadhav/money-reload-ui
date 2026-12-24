import { ContactLink, LegalPage, LegalSection } from "@/components/Legal/LegalPage";
import { PATHS } from "@/constants/path";

const CookiePolicyPage = async () => (
  <LegalPage
    path={PATHS.COOKIE_POLICY}
    title="Cookies and Browser Storage"
    intro="This page lists what MoneyReload, Google Analytics and Disqus save in your browser. We show no ads. MoneyReload itself sets no cookies. It uses your browser's local storage, which stays on your device."
  >
    <LegalSection title="What MoneyReload saves">
      <ul>
        <li>
          <strong>Sign-in</strong> (<code>moneyreload.auth</code>): keeps you signed
          in. It is removed when you sign out.
        </li>
        <li>
          <strong>Currency</strong> (<code>currency</code>): the currency you chose,
          or the one picked for your country.
        </li>
        <li>
          <strong>Recent calculators</strong> (
          <code>moneyreload.recentCalculators</code>): the last calculators you
          opened, so that the menu can offer them again.
        </li>
        <li>
          <strong>Display choices</strong>: whether the side menu is collapsed, and
          which columns the stocks table shows.
        </li>
        <li>
          <strong>Short-lived copies</strong> of some lists, so that pages open
          faster.
        </li>
      </ul>
    </LegalSection>

    <LegalSection title="Cookies set by other companies">
      <ul>
        <li>
          <strong>Google Analytics</strong> sets cookies whose names start with{" "}
          <code>_ga</code>. They hold a random ID that lets us count visits.
        </li>
        <li>
          <strong>Disqus</strong>, which runs the comments under blog articles, may set
          its own cookies when you open an article.
        </li>
      </ul>
      <p>
        These are not needed for the calculators or your account to work. You can
        switch off Analytics with{" "}
        <a
          href="https://tools.google.com/dlpage/gaoptout"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google&apos;s opt-out add-on
        </a>
        .
      </p>
    </LegalSection>

    <LegalSection title="How to clear or block them">
      <p>
        Your browser&apos;s privacy settings let you delete this site&apos;s cookies
        and storage, or block cookies from other companies. If you clear the
        storage, you will be signed out and your display choices are reset. Your
        account data is not affected.
      </p>
    </LegalSection>

    <LegalSection title="Contact">
      <p>
        Questions? Write to <ContactLink />.
      </p>
    </LegalSection>
  </LegalPage>
);

export default CookiePolicyPage;
