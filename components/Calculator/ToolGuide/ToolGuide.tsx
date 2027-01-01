"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Accordion } from "uireload";
import { ActionButton, DialogActions, DialogContent, DialogTitle } from "@/components/Elements";
import AppDialog from "@/components/Common/AppDialog/AppDialog";
import { pageAddress } from "@/helpers/seo";
import type { ToolGuideContent } from "./types";

import styles from "./ToolGuide.module.css";

/** What counts as using the tool. Opening a question or the guide's own links does not. */
const USE_EVENTS = ["pointerdown", "keydown", "input", "change"] as const;

type Props = {
  /** The id of the element that holds the tool's inputs and results. */
  toolId: string;
  guide: ToolGuideContent;
};

/**
 * The guide under a calculator. It is in the HTML from the server, so search engines read every
 * answer. It goes as soon as someone uses the tool (a click, a key, a typed value or a chosen file
 * inside the tool's own element), and it stays gone until the page is loaded again. The footer
 * button opens the same guide in a dialog, which leaves the tool and its values alone.
 */
const ToolGuide = ({ toolId, guide }: Props) => {
  const [dismissed, setDismissed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const tool = document.getElementById(toolId);
    if (!tool) return;
    const onUse = () => setDismissed(true);
    USE_EVENTS.forEach((type) => tool.addEventListener(type, onUse, true));
    return () => {
      USE_EVENTS.forEach((type) => tool.removeEventListener(type, onUse, true));
    };
  }, [dismissed, toolId]);

  const steps = (
    <ol className={styles.steps}>
      {guide.steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );

  return (
    <>
      {!dismissed && (
        <section className={styles.guide} aria-labelledby="tool-guide-heading">
          <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/calculators/">Calculators</Link>
              </li>
              <li aria-current="page">{guide.name}</li>
            </ol>
          </nav>
          <h2 id="tool-guide-heading" className={styles.heading}>
            {guide.howToHeading}
          </h2>
          {steps}
          <h3 className={styles.subheading}>Formats and limits</h3>
          <ul className={styles.limits}>
            {guide.limits.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <h3 className={styles.subheading}>Questions</h3>
          <Accordion
            defaultValue="faq-0"
            selectionMode="single"
            variant="separated"
            items={guide.faqs.map((faq, index) => ({
              id: `faq-${index}`,
              title: faq.question,
              children: faq.answer,
            }))}
          />
          <nav aria-label="Related calculators" className={styles.related}>
            <h3 className={styles.subheading}>Try next</h3>
            <ul>
              {guide.related.map((tool) => (
                <li key={tool.path}>
                  <Link href={pageAddress(tool.path)}>{tool.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      )}

      <footer className={styles.footer}>
        <ActionButton onClick={() => setDialogOpen(true)}>
          How to use this tool
        </ActionButton>
      </footer>

      <AppDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        size="md"
        title={guide.howToHeading}
      >
        <DialogTitle>{guide.howToHeading}</DialogTitle>
        <DialogContent>
          {steps}
          <ul className={styles.limits}>
            {guide.limits.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </DialogContent>
        <DialogActions>
          <ActionButton onClick={() => setDialogOpen(false)}>Close</ActionButton>
        </DialogActions>
      </AppDialog>
    </>
  );
};

export default ToolGuide;
