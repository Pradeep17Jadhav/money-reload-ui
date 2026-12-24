"use client";

import Link from "next/link";
import { Breadcrumbs } from "uireload";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";

import styles from "./CalculatorPageHeader.module.css";

/** The way back to all calculators. A client file, because a server page cannot hand over `Link`. */
const CalculatorBreadcrumb = ({ title }: { title: string }) => (
  <Breadcrumbs
    className={styles.breadcrumb}
    items={[
      { id: "calculators", label: "Calculators", href: "/calculators" },
      { id: "current", label: title },
    ]}
    label="Breadcrumb"
    linkComponent={Link}
    separator={<ChevronRightRoundedIcon fontSize="inherit" />}
    underline="none"
    wrap={false}
  />
);

export default CalculatorBreadcrumb;
