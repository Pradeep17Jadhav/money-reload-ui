"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PanelHead from "@/components/Common/PanelHead/PanelHead";
import { LinkCard } from "@/components/Elements";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import { rememberCalculator } from "@/helpers/recentCalculators";
import type { ToolLink } from "@/constants/tools";

import styles from "./RelatedCalculators.module.css";

export const MAX_RELATED = 6;

/** Same-shelf calculators first, then popular ones, then the rest; never the current one. */
export const pickRelated = (
  tools: ToolLink[],
  pathname: string | null,
): ToolLink[] => {
  const candidates = tools.filter(
    (tool) => tool.category && tool.to !== pathname,
  );
  const current = tools.find((tool) => tool.to === pathname);
  const rank = (tool: ToolLink) =>
    (current?.category && tool.category === current.category ? 0 : 2) +
    (tool.popular ? 0 : 1);
  return candidates
    .map((tool, order) => ({ tool, order }))
    .sort((a, b) => rank(a.tool) - rank(b.tool) || a.order - b.order)
    .slice(0, MAX_RELATED)
    .map(({ tool }) => tool);
};

/** Other calculators worth trying next, as a row of cards under the current one. */
const RelatedCalculators = () => {
  const pathname = usePathname();
  const tools = pickRelated(useToolLinks(), pathname);

  // Remember this calculator for the "Recent" row of the calculators menu.
  useEffect(() => {
    if (pathname) rememberCalculator(pathname);
  }, [pathname]);

  if (!tools.length) return null;

  return (
    <section className={styles.related} aria-labelledby="related-heading">
      <PanelHead title="Try another calculator" titleId="related-heading">
        <Link href="/calculators" className={styles.all}>
          See all
        </Link>
      </PanelHead>
      <ul className={styles.row}>
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <li key={tool.to}>
              <LinkCard
                classNames={{ description: styles.hint, title: styles.label }}
                description={tool.description}
                href={tool.to}
                icon={<Icon />}
                title={tool.label}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default RelatedCalculators;
