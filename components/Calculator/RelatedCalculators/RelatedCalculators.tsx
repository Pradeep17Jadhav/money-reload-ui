"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import { useCurrency } from "@/contexts/currency";
import {
  calculatorsFor,
  relatedCalculators,
} from "@/constants/calculatorCatalog";
import { recordRecentCalculator } from "@/hooks/Navigation/useRecentCalculators";

import styles from "./RelatedCalculators.module.css";

/**
 * Other calculators to try, as a row of cards under the current one: the same category
 * first, then the rest. Also remembers this calculator as recently used, so the topbar
 * launcher can offer it again.
 */
const RelatedCalculators = () => {
  const pathname = usePathname();
  const { isINR } = useCurrency();

  useEffect(() => {
    recordRecentCalculator(pathname);
  }, [pathname]);

  const tools = useMemo(
    () => relatedCalculators(pathname ?? "", calculatorsFor(isINR)),
    [pathname, isINR],
  );

  if (!tools.length) return null;

  return (
    <section className={styles.related} aria-labelledby="related-heading">
      <div className={styles.head}>
        <h2 id="related-heading" className={styles.title}>
          Try another calculator
        </h2>
        <Link href="/calculators" className={styles.all}>
          See all
        </Link>
      </div>
      <ul className={styles.row}>
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <li key={tool.path}>
              <Link href={tool.path} className={styles.card}>
                <span className={styles.icon}>
                  <Icon fontSize="small" />
                </span>
                <span className={styles.text}>
                  <span className={styles.label}>{tool.shortName}</span>
                  <span className={styles.hint}>{tool.description}</span>
                </span>
                <ArrowOutwardRoundedIcon className={styles.arrow} fontSize="small" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default RelatedCalculators;
