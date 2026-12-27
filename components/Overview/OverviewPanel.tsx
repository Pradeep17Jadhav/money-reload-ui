"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import classnames from "classnames";
import ChevronRightIcon from "uireload/icons/ChevronRight";
import { ActionButton } from "@/components/Elements";
import { ErrorBanner, LoadingState } from "@/components/Workspace";
import PanelHead from "@/components/Common/PanelHead/PanelHead";

import styles from "./Overview.module.css";

type Props = {
  title: string;
  /** The page with the whole story. */
  href: string;
  className?: string;
  isLoading: boolean;
  error?: string | null;
  /** Said in place of the content when there is nothing to show. */
  empty?: string | false;
  testId: string;
  children: ReactNode;
};

/** One feature on the overview: what matters most of it, and the way to its page. */
const OverviewPanel = ({
  title,
  href,
  className,
  isLoading,
  error,
  empty,
  testId,
  children,
}: Props) => (
  <section
    className={classnames("mr-surface", styles.panel, className)}
    aria-label={title}
    data-testid={testId}
  >
    <PanelHead title={title}>
      <ActionButton
        as={Link}
        href={href}
        size="sm"
        variant="ghost"
        endIcon={<ChevronRightIcon />}
        aria-label={`Open ${title}`}
      >
        Open
      </ActionButton>
    </PanelHead>
    {error && <ErrorBanner>{error}</ErrorBanner>}
    {isLoading ? (
      <LoadingState label={`Loading ${title.toLowerCase()}`} />
    ) : empty ? (
      !error && <p className={styles.empty}>{empty}</p>
    ) : (
      children
    )}
  </section>
);

export default OverviewPanel;
