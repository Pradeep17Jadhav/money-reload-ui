"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { TableOfContents } from "uireload";

import styles from "./LearnSection.module.css";

type Heading = { id: string; label: string };

const slug = (text: string, index: number) =>
  `learn-${index}-${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)}`;

type Props = {
  /** The explainer article (server-rendered). */
  children?: ReactNode;
  faqs?: ReactNode;
};

/**
 * The reading part of a calculator page: the article at a comfortable measure, with a
 * sticky "On this page" rail built from its own h2 headings, and the FAQs after it.
 * The contents are read from the rendered article, so the copy stays the single source.
 */
const LearnSection = ({ children, faqs }: Props) => {
  const articleRef = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    const found = Array.from(article.querySelectorAll("h2")).map(
      (node, index) => {
        if (!node.id) node.id = slug(node.textContent ?? "", index);
        node.style.scrollMarginTop = "96px";
        return { id: node.id, label: node.textContent ?? "" };
      },
    );
    setHeadings(found);
  }, []);

  return (
    <section className={styles.learn} aria-labelledby="learn-heading">
      <header className={styles.header}>
        <span className="mr-eyebrow">Learn</span>
        <h2 id="learn-heading" className={styles.title}>
          Understand the numbers
        </h2>
      </header>

      <div className={styles.layout}>
        {headings.length > 1 && (
          <TableOfContents
            classNames={{
              root: styles.toc,
              title: styles.tocTitle,
              list: styles.tocList,
              link: styles.tocLink,
            }}
            items={headings}
            line={false}
            title="On this page"
            titleAs="span"
          />
        )}
        <div className={styles.body}>
          {children && (
            <div className={styles.article} ref={articleRef}>
              {children}
            </div>
          )}
          {faqs && <div className={styles.faqs}>{faqs}</div>}
        </div>
      </div>
    </section>
  );
};

export default LearnSection;
