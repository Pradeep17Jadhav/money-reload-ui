import { getConfig } from "@/helpers/config";
import type { Config } from "@/types/ConfigTypes";
import { CALCULATOR_HINTS } from "./constants";
import CalculatorsHub from "./CalculatorsHub";

import styles from "./CalculatorsPage.module.css";

const CalculatorsPage = async () => {
  const config: Config = await getConfig();
  const { homePage } = config;
  const tiles = (homePage?.calculatorTiles || []).map((tile) => ({
    path: tile.path,
    label: tile.label,
    imgSrc: tile.imgSrc,
    description: tile.description ?? CALCULATOR_HINTS[tile.path],
  }));

  return (
    <main className={styles.container}>
      <header className={styles.pageHeader}>
        <span className="mr-eyebrow">Calculators</span>
        <h1 className={styles.pageTitle}>Our Finance Calculators</h1>
        <p className={styles.pageSubtitle}>
          Take control of your money with easy-to-use calculators and guides
          designed to help you make informed financial decisions.
        </p>
      </header>

      <CalculatorsHub tiles={tiles} />
    </main>
  );
};

export default CalculatorsPage;
