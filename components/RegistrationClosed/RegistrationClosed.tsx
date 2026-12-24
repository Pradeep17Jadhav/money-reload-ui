import Link from "next/link";
import { PATHS } from "@/constants/path";
import styles from "./RegistrationClosed.module.css";

const RegistrationClosed = () => (
  <section className={styles.container}>
    <h1>Registration is closed</h1>
    <p>
      MoneyReload is a personal project and is not taking new accounts. The
      calculators and the blog stay free to use without one.
    </p>
    <p>
      Already have an account? <Link href={PATHS.LOGIN}>Sign in</Link>
    </p>
  </section>
);

export default RegistrationClosed;
