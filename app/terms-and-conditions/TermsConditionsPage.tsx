import Link from "next/link";
import { ContactLink, LegalPage, LegalSection } from "@/components/Legal/LegalPage";
import { SITE_ADDRESS } from "@/constants/site";
import { PATHS } from "@/constants/path";

const TermsConditionsPage = async () => (
  <LegalPage
    path={PATHS.TERMS_AND_CONDITIONS}
    title="Terms of Use"
    intro={
      <>
        These terms apply when you use MoneyReload ({SITE_ADDRESS}). Please read
        them. If you do not agree with them, please do not use the site.
      </>
    }
  >
    <LegalSection title="What MoneyReload is">
      <p>
        MoneyReload is a personal project by Pradeep Jadhav, an individual in
        Mumbai, India. It was made mainly for personal use and is shared free of
        charge. There are no
        paid plans and no ads, and it is not a financial service.
      </p>
    </LegalSection>

    <LegalSection title="Using the site">
      <ul>
        <li>Use it for your own personal, lawful purposes.</li>
        <li>
          Do not try to break into it, overload it, copy it in bulk, or reach
          another person&apos;s data.
        </li>
        <li>Do not enter data that you have no right to share.</li>
      </ul>
    </LegalSection>

    <LegalSection title="Your account">
      <p>
        New accounts are closed to the public. If you already have an account, you
        must be 18 or over to use it. Keep your password private and
        tell us if you think that someone else has used your account. We may suspend
        an account that breaks these terms or puts the service at risk. You can stop
        using the site at any time and ask us to erase your account.
      </p>
    </LegalSection>

    <LegalSection title="Your content">
      <p>
        What you enter stays yours. You allow us to store and process it only to run
        the app for you, as the{" "}
        <Link href={PATHS.PRIVACY_POLICY}>privacy policy</Link> describes.
      </p>
    </LegalSection>

    <LegalSection title="Results are estimates, not advice">
      <p>
        Calculator results are not guaranteed. They depend on what you enter and on
        assumptions that may not fit your case. We give no
        financial, investment, trading, tax or legal advice, free or paid. Please read the{" "}
        <Link href={PATHS.LEGAL}>legal and disclaimer page</Link>.
      </p>
    </LegalSection>

    <LegalSection title="Availability">
      <p>
        We may change, pause or close any part of the site, and data can be lost.
        Keep your own copy of anything important. If we plan to close the site for
        good, we will try to give notice here first.
      </p>
    </LegalSection>

    <LegalSection title="Copyright, names and logos">
      <p>
        The <Link href={PATHS.COPYRIGHT}>copyright page</Link> explains who owns
        what, and how to ask us to change or remove something.
      </p>
    </LegalSection>

    <LegalSection title="No warranty and limited liability">
      <p>
        The site is provided &quot;as is&quot; and &quot;as available&quot;, without
        warranties of any kind. As far as the law allows, we are not liable for any
        loss that comes from using the site, from relying on its results, or from
        not being able to use it. Nothing in these terms removes a right or a
        liability that the law does not allow to be removed.
      </p>
    </LegalSection>

    <LegalSection title="If something is wrong, talk to us first">
      <p>
        If you have a problem or an objection, please write to <ContactLink />{" "}
        before taking any other step. We want to settle it in a friendly way, and we
        are ready to make changes. This is a request. It does not take away any of
        your legal rights.
      </p>
    </LegalSection>

    <LegalSection title="Governing law">
      <p>
        The laws of India apply to these terms. The courts in Mumbai, India, have
        jurisdiction, unless the law that protects you says otherwise.
      </p>
    </LegalSection>

    <LegalSection title="Changes to the terms">
      <p>
        We may update these terms. The current version is always on this page, with
        its date at the top.
      </p>
    </LegalSection>
  </LegalPage>
);

export default TermsConditionsPage;
