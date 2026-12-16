import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Typography,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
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
      <div className={styles.list}>
        {faqs.map((faq, index) => (
          <Accordion key={index}>
            <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
              <Typography component="span" className={styles.question}>
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography className={styles.answer}>{faq.answer}</Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </div>
    </section>
  );
};

export default FAQs;
