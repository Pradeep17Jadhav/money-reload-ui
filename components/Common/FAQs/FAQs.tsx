"use client";

import { Accordion } from "uireload";
import { FAQ } from "@/types/ConfigTypes";

import styles from "./FAQs.module.css";

type Props = {
  faqs: FAQ[];
};

/** Frequently asked questions under a calculator, as a quiet accordion list. */
const FAQs = async ({ faqs }: Props) => {
  if (!faqs.length) {
    return null;
  }

  return (
    <section className={styles.faqs} aria-labelledby="faqs-heading">
      <h2 id="faqs-heading" className={styles.heading}>
        Frequently asked questions
      </h2>
      <Accordion
        className={styles.list}
        classNames={{
          item: styles.item,
          trigger: styles.question,
          panel: styles.answer,
        }}
        items={faqs.map((faq, index) => ({
          id: `faq-${index}`,
          title: faq.question,
          children: faq.answer,
        }))}
        selectionMode="multiple"
        variant="separated"
      />
    </section>
  );
};

export default FAQs;
