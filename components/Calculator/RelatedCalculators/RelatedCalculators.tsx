"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";

import styles from "./RelatedCalculators.module.css";

/** The other calculators, as a row of cards under the current one. */
const RelatedCalculators = () => {
  const pathname = usePathname();
  const tools = useToolLinks().filter(
    (tool) =>
      tool.to !== pathname && tool.to !== "/calculators" && tool.to !== "/addBlog",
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
            <li key={tool.to}>
              <Link href={tool.to} className={styles.card}>
                <span className={styles.icon}>
                  <Icon fontSize="small" />
                </span>
                <span className={styles.text}>
                  <span className={styles.label}>{tool.label}</span>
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
