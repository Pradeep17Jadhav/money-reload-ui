"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import classnames from "classnames";
import Popover from "@mui/material/Popover";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CalculatorDirectory from "@/components/Navigation/CalculatorDirectory/CalculatorDirectory";
import { CALCULATORS_HUB_PATH } from "@/constants/calculatorCatalog";
import { onlyCalculators } from "@/constants/tools";
import type { ToolLink } from "@/constants/tools";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import { useRecentCalculators } from "@/hooks/Navigation/useRecentCalculators";

import styles from "./CalculatorLauncher.module.css";

type Props = {
  className?: string;
};

const matches = (tool: ToolLink, query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = [tool.title, tool.label, tool.description, tool.group, tool.keywords]
    .join(" ")
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
};

/**
 * The calculators, one click from anywhere in the signed-in app: a button in the top bar
 * that opens every calculator, shelved by category, with a filter and the ones used last.
 * It replaces the long per-calculator list the sidebar used to carry.
 */
const CalculatorLauncher = ({ className }: Props) => {
  const pathname = usePathname();
  const tools = onlyCalculators(useToolLinks());
  const recentPaths = useRecentCalculators();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const visible = useMemo(
    () => (query.trim() ? tools.filter((tool) => matches(tool, query)) : tools),
    [tools, query],
  );
  const recent = useMemo(
    () =>
      recentPaths
        .map((path) => tools.find((tool) => tool.to === path))
        .filter((tool): tool is ToolLink => Boolean(tool)),
    [recentPaths, tools],
  );

  const close = () => setOpen(false);
  const isOnCalculator = tools.some((tool) => tool.to === pathname);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={classnames(styles.trigger, className, {
          [styles.triggerActive]: isOnCalculator || pathname === CALCULATORS_HUB_PATH,
        })}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Calculators"
        onClick={() => setOpen((current) => !current)}
      >
        <AppsRoundedIcon fontSize="small" aria-hidden="true" />
        <span className={styles.triggerText}>Calculators</span>
        <ExpandMoreRoundedIcon
          fontSize="small"
          aria-hidden="true"
          className={classnames(styles.caret, { [styles.caretOpen]: open })}
        />
      </button>

      <Popover
        open={open}
        anchorEl={triggerRef.current}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            className: styles.panel,
            role: "dialog",
            "aria-label": "Calculators",
          } as object,
        }}
      >
        <div className={styles.header}>
          <label className={styles.search}>
            <SearchRoundedIcon fontSize="small" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter calculators"
              aria-label="Filter calculators"
              autoFocus
            />
          </label>
          <Link href={CALCULATORS_HUB_PATH} className={styles.hubLink} onClick={close}>
            All calculators
            <ArrowForwardRoundedIcon fontSize="small" aria-hidden="true" />
          </Link>
        </div>

        {!query.trim() && recent.length > 0 && (
          <nav className={styles.recent} aria-label="Recently used calculators">
            <span className={styles.recentTitle}>
              <HistoryRoundedIcon fontSize="inherit" aria-hidden="true" />
              Recent
            </span>
            {recent.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.to}
                  href={tool.to}
                  onClick={close}
                  className={styles.recentChip}
                >
                  <Icon fontSize="inherit" aria-hidden="true" />
                  {tool.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className={styles.body}>
          {visible.length > 0 ? (
            <CalculatorDirectory
              items={visible}
              activePath={pathname}
              onNavigate={close}
            />
          ) : (
            <p className={styles.empty}>No calculator matches “{query}”.</p>
          )}
        </div>
      </Popover>
    </>
  );
};

export default CalculatorLauncher;
