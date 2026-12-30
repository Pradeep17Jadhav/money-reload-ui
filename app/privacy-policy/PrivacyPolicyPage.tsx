import Link from "next/link";
import { ContactLink, LegalPage, LegalSection } from "@/components/Legal/LegalPage";
import { SITE_ADDRESS } from "@/constants/site";
import { PATHS } from "@/constants/path";

const PrivacyPolicyPage = async () => (
  <LegalPage
    path={PATHS.PRIVACY_POLICY}
    title="Privacy Policy"
    intro={
      <>
        This page explains what MoneyReload ({SITE_ADDRESS}) stores about you,
        why, and what you can ask us to do with it. MoneyReload is a personal
        project run by one person, Pradeep Jadhav, in Mumbai, India. &quot;We&quot;
        and &quot;us&quot; on these pages mean that person.
      </>
    }
  >
    <LegalSection title="In short">
      <ul>
        <li>You can use the calculators and read the blog without an account.</li>
        <li>
          New accounts are closed. If you already have one, we store what you type into
          it so that the app can show it back to you.
        </li>
        <li>We do not sell your personal data to anyone.</li>
        <li>
          We show no ads. The site uses Google Analytics to count visits.
        </li>
        <li>You can ask us to show, correct or erase your data at any time.</li>
      </ul>
    </LegalSection>

    <LegalSection title="What we store when you have an account">
      <ul>
        <li>
          <strong>Your profile:</strong> username, email address, first and last
          name, country and gender. We use it to sign you in and to show your
          account.
        </li>
        <li>
          <strong>Your password:</strong> only as a one-way hash (bcrypt). We
          cannot read the password itself.
        </li>
        <li>
          <strong>Your passkeys:</strong> the public half of each one, the kind of
          device it was made on, and when it was last used. The secret half,
          and your fingerprint, face or PIN, stay on your device and never reach us.
        </li>
        <li>
          <strong>Your authenticator app:</strong> the key it makes codes from,
          encrypted, and when it was added and last used. We need the key to check
          a code, so it cannot be a one-way hash.
        </li>
        <li>
          <strong>Your recovery codes:</strong> only as a one-way hash.
        </li>
        <li>
          <strong>Your sign-ins:</strong> the time, IP address and browser details
          of each session. We use them to keep you signed in and to end a session
          safely. A session record is removed after it expires.
        </li>
        <li>
          <strong>The records you add:</strong> income, salary, expenses, budgets, loans,
          goals, provident fund balances, gold, other things you own or owe, your
          net worth of each month, investments, deposits, stocks, mutual funds, subscriptions, recurring
          payments, merchants, saved calculations, notes and alert settings.
        </li>
        <li>
          <strong>Bank accounts and cards:</strong> the names you give them, the
          bank, the account holder&apos;s name, the last four digits, and for cards
          the expiry date, bill dates and limit if you enter them. We never ask for
          a full card or account number, CVV, PIN or banking password. Please do
          not type them into notes.
        </li>
        <li>
          <strong>Contacts:</strong> the name, phone number, email address, city,
          country, relationship and notes you enter for other people. Add someone
          only if you may share their details, and only what you need.
        </li>
        <li>
          <strong>Telegram, only if you connect it:</strong> your Telegram user ID,
          username and name.
        </li>
      </ul>
      <p>
        We do not connect to your bank and we do not read your messages or emails.
        Everything in your account is there because you entered it.
      </p>
    </LegalSection>

    <LegalSection title="Why we use it">
      <p>
        We use your data to run the app for you: to sign you in, show and total
        your records, send the alerts you switched on, and keep the service working
        and safe. We store account data because you created an account and entered it.
        We do not use your financial records for advertising, and we do not send
        them to Google.
      </p>
    </LegalSection>

    <LegalSection title="Other companies involved">
      <ul>
        <li>
          <strong>Vercel</strong> hosts the site and our server. Like any host, it
          handles your IP address and the usual request details, and may keep
          technical logs.
        </li>
        <li>
          <strong>MongoDB Atlas</strong> hosts the database that holds your account
          data.
        </li>
        <li>
          <strong>Google Analytics</strong> tells us which pages and calculators are
          used. It receives the pages you open, a random visitor ID and details of
          your browser and device. We do not send it the amounts you enter.
        </li>
        <li>
          <strong>ipapi.co</strong> is asked for your country on your first visit,
          so that we can choose a currency. It sees your IP address. We keep only
          the currency, in your browser.
        </li>
        <li>
          <strong>Google&apos;s icon service and Simple Icons</strong> supply some
          bank and subscription logos. Your browser loads those logos from them, so
          they see your IP address and which logo was asked for.
        </li>
        <li>
          <strong>Yahoo Finance, AMFI and mfapi.in</strong> supply share prices and
          mutual fund values. Our server asks them for a share or a fund. It does
          not tell them who you are.
        </li>
        <li>
          <strong>Telegram</strong> carries the messages between you and our bot, if
          you connect it. Telegram&apos;s own privacy policy applies there.
        </li>
      </ul>
      <p>
        These companies may process data outside India. We may also share data when
        the law requires it.
      </p>
    </LegalSection>

    <LegalSection title="How long we keep it">
      <p>
        We keep account data until you ask us to erase it. When you delete a record
        in the app, it disappears from your account, but most records stay in our
        database, marked as deleted. Disconnecting Telegram works the same way.
        Write to us if you want those erased completely.
      </p>
    </LegalSection>

    <LegalSection title="How we protect it">
      <p>
        The site uses an encrypted connection (HTTPS), passwords are hashed, and the
        app shows each account only its own records. No service is perfectly secure,
        and this is a personal project, so please do not store anything here that
        you could not bear to lose or have exposed. If we learn of a breach that
        affects your personal data, we will tell the people affected and the
        authorities as the law requires.
      </p>
    </LegalSection>

    <LegalSection title="Your choices and rights">
      <p>
        You can edit your profile and records in the app. There is no button yet to
        delete a whole account or to export everything. For that, write to{" "}
        <ContactLink /> from the email address of your account. You can ask us to:
      </p>
      <ul>
        <li>tell you what personal data we hold about you, and give you a copy;</li>
        <li>correct or complete it;</li>
        <li>erase it and close your account;</li>
        <li>stop using it, by withdrawing your consent;</li>
        <li>look into a complaint about how we handled it.</li>
      </ul>
      <p>
        We aim to answer within 30 days. India&apos;s Digital Personal Data
        Protection Act, 2023 is coming into force in stages, and it also gives you
        the right to complain to the Data Protection Board of India once those parts
        apply. Please write to us first, so that we can try to put things right.
      </p>
    </LegalSection>

    <LegalSection title="Children">
      <p>
        Accounts are for people aged 18 or over. If you believe that a child has
        created one, tell us and we will remove it.
      </p>
    </LegalSection>

    <LegalSection title="Cookies and browser storage">
      <p>
        The <Link href={PATHS.COOKIE_POLICY}>cookies page</Link> lists what is saved
        in your browser and how to clear or block it.
      </p>
    </LegalSection>

    <LegalSection title="Changes and contact">
      <p>
        If we change this policy, we will update this page and the date at the top.
        For any question about your data, write to <ContactLink />.
      </p>
    </LegalSection>
  </LegalPage>
);

export default PrivacyPolicyPage;
