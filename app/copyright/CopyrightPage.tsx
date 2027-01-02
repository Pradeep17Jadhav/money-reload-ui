import { ContactLink, LegalPage, LegalSection } from "@/components/Legal/LegalPage";
import { PATHS } from "@/constants/path";
import { PROJECTS } from "@/constants/projects";

const CopyrightPage = async () => (
  <LegalPage
    path={PATHS.COPYRIGHT}
    title="Copyright and Removal Requests"
    intro="We respect the work and the names of others. If something on MoneyReload should not be here, tell us. An email is enough."
  >
    <LegalSection title="Our own content">
      <p>
        The MoneyReload name, design, code and original texts belong to Pradeep
        Jadhav, unless a page says otherwise. You may use the site, link to it and
        quote short parts with a link back. Please ask before you copy more than
        that.
      </p>
    </LegalSection>

    <LegalSection title="Names and logos of others">
      <p>
        The names and logos of banks, subscription services and other companies
        belong to their owners. We show them only so that you can recognise an
        account or a service in your own list. It does not mean that these companies
        are connected with MoneyReload or endorse it.
      </p>
    </LegalSection>

    <LegalSection title="Open-source software">
      <p>
        MoneyReload is built with open-source software, including Next.js, React,{" "}
        {PROJECTS.uireload.name} and jsPDF, and uses the Inter, Manrope and Roboto fonts and
        logos from Simple Icons. Each belongs to its authors and is used under its
        own licence.
      </p>
    </LegalSection>

    <LegalSection title="Ask us to change or remove something">
      <p>
        If you own something that is shown here, or if you object to anything else on
        the site, write to <ContactLink /> and tell us:
      </p>
      <ul>
        <li>what it is, and the address of the page where you saw it;</li>
        <li>what you would like us to do: remove it, change it or add a credit;</li>
        <li>how you are connected to it, for example as its owner.</li>
      </ul>
      <p>
        We will review your request promptly and change or remove the item where that
        is appropriate. There is no need to start a legal process for this, though you
        keep all your legal rights.
      </p>
    </LegalSection>
  </LegalPage>
);

export default CopyrightPage;
