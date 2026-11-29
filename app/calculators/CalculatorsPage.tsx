import CalculatorBannerItem from "@/components/CalculatorBannerItem/CalculatorBannerItem";
import { getConfig } from "@/helpers/config";
import type { Config } from "@/types/ConfigTypes";
import { CALCULATOR_HINTS } from "./constants";

import styles from "./CalculatorsPage.module.css";

const CalculatorsPage = async () => {
  const config: Config = await getConfig();
  const { homePage } = config;
  const calculatorTiles = homePage?.calculatorTiles || [];

  return (
    <main className={styles.container}>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Our Finance Calculators</h1>
        <p className={styles.pageSubtitle}>
          Take control of your money with easy-to-use calculators and guides designed
          to help you make informed financial decisions.
        </p>
      </header>

      <div className={styles.grid}>
        {calculatorTiles.map((tile) => (
          <CalculatorBannerItem
            key={tile.path}
            className={styles.calculatorBannerItem}
            img={tile.imgSrc}
            label={tile.label}
            desciption={tile.description ?? CALCULATOR_HINTS[tile.path]}
            path={tile.path}
          />
        ))}
      </div>
    </main>
  );
};

export default CalculatorsPage;
