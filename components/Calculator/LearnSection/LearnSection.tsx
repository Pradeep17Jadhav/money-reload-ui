"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import classnames from "classnames";

import styles from "./LearnSection.module.css";

type Heading = { id: string; text: string };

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
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    const found = Array.from(article.querySelectorAll("h2")).map(
      (node, index) => {
        if (!node.id) node.id = slug(node.textContent ?? "", index);
        node.style.scrollMarginTop = "96px";
        return { id: node.id, text: node.textContent ?? "" };
      },
    );
    setHeadings(found);

    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    found.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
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
          <nav className={styles.toc} aria-label="On this page">
            <span className={styles.tocTitle}>On this page</span>
            <ol>
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className={classnames({
                      [styles.tocActive]: heading.id === activeId,
                    })}
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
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
