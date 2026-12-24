import { ContactLink, LegalPage, LegalSection } from "@/components/Legal/LegalPage";
import { PATHS } from "@/constants/path";

const LegalRegulatoryPage = async () => (
  <LegalPage
    path={PATHS.LEGAL}
    title="Legal and Disclaimer"
    intro="MoneyReload gives you calculators and a place to keep your own money records. It does not give advice, sell financial products or handle money."
  >
    <LegalSection title="Not a regulated service">
      <p>
        MoneyReload is a personal project. It is not a bank, broker, insurer, lender,
        mutual fund distributor, investment adviser or research analyst. Neither the
        site nor Pradeep Jadhav is registered with or licensed by SEBI, the RBI, IRDAI or any other financial
        authority.
      </p>
    </LegalSection>

    <LegalSection title="Not advice">
      <p>
        The calculators, blog articles, charts, alerts and other content are general
        information for learning and planning. Pradeep Jadhav gives no financial, investment, trading, tax
        or legal advice, free or paid, here or anywhere else. Nothing here is a
        recommendation to buy, sell or hold anything.
        Before you decide, check the figures with your bank, lender or fund house,
        and speak to a qualified adviser if you need one.
      </p>
    </LegalSection>

    <LegalSection title="Estimates can be wrong">
      <p>
        Results depend on what you enter and on simple assumptions, for example that
        a rate or a return stays the same. Real rates, fees, taxes and rounding
        differ. Tax rules and interest rates change, and this site may not be up to
        date.
      </p>
    </LegalSection>

    <LegalSection title="Share prices and fund values">
      <p>
        Prices and fund values come from other sources, such as Yahoo Finance, AMFI
        and mfapi.in. They can be delayed, incomplete or wrong. They are there to
        help you follow your own records and are not meant for trading. Investments
        in securities and mutual funds are subject to market risks. Past performance
        does not predict future results.
      </p>
    </LegalSection>

    <LegalSection title="No connection with other companies">
      <p>
        MoneyReload is not connected with, or endorsed by, any bank, card issuer,
        fund house, stock exchange, subscription service or other company named on
        it.
      </p>
    </LegalSection>

    <LegalSection title="Objections and disputes">
      <p>
        If anything on this site concerns you, write to <ContactLink />. We will look
        at it promptly, and we are ready to change or remove things. We ask you to
        contact us first, but this does not limit your legal rights.
      </p>
    </LegalSection>
  </LegalPage>
);

export default LegalRegulatoryPage;
