"use client";

import { useId } from "react";
import Link from "next/link";
import classnames from "classnames";
import type { ElementType } from "react";
import { CALCULATOR_CATEGORY_ORDER } from "@/constants/calculatorCatalog";
import { isActivePath } from "@/constants/path";

import styles from "./CalculatorDirectory.module.css";

export type DirectoryItem = {
  to: string;
  label: string;
  description?: string;
  icon?: ElementType;
  group?: string;
  isNew?: boolean;
};

type Props = {
  items: DirectoryItem[];
  activePath?: string | null;
  onNavigate?: () => void;
  /** `columns` lays the shelves side by side (mega menu); `stack` lists them (narrow panels). */
  layout?: "columns" | "stack";
  className?: string;
};

const OTHER = "More";

/**
 * Calculators shelved by category, each a compact row with an icon, its name and a hint.
 * The link holds only the name, so a screen reader announces the calculator, not its
 * description; the whole row is still the click target.
 */
const CalculatorDirectory = ({
  items,
  activePath,
  onNavigate,
  layout = "columns",
  className,
}: Props) => {
  const baseId = useId();
  const order: string[] = [...CALCULATOR_CATEGORY_ORDER, OTHER];
  const groups = order
    .map((name) => ({
      name,
      items: items.filter((item) => (item.group ?? OTHER) === name),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div
      className={classnames(
        styles.directory,
        layout === "stack" ? styles.stack : styles.columns,
        className,
      )}
    >
      {groups.map((group) => {
        const headingId = `${baseId}-${group.name.replace(/\W+/g, "")}`;
        return (
          <section key={group.name} className={styles.group} aria-labelledby={headingId}>
            <h3 id={headingId} className={styles.groupTitle}>
              {group.name}
            </h3>
            <ul className={styles.list}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(activePath ?? "", item.to);
                const hintId = item.description
                  ? `${baseId}-${item.to.replace(/\W+/g, "-")}`
                  : undefined;
                return (
                  <li
                    key={item.to}
                    className={classnames(styles.item, { [styles.active]: active })}
                  >
                    {Icon && (
                      <span className={styles.icon} aria-hidden="true">
                        <Icon fontSize="small" />
                      </span>
                    )}
                    <span className={styles.text}>
                      <span className={styles.labelRow}>
                        <Link
                          href={item.to}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          aria-describedby={hintId}
                          className={styles.link}
                        >
                          {item.label}
                        </Link>
                        {item.isNew && <span className={styles.badge}>New</span>}
                      </span>
                      {item.description && (
                        <span id={hintId} className={styles.hint}>
                          {item.description}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default CalculatorDirectory;
