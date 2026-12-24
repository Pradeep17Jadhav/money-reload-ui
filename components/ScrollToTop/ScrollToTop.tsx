"use client";

import { useEffect, useState } from "react";
import classnames from "classnames";
import { useMediaQuery } from "uireload";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { IconButton } from "@/components/Elements";
import { BELOW_MD_QUERY } from "@/constants/breakpoints";

import styles from "./ScrollToTop.module.css";

const ScrollToTop = () => {
  const isMobile = useMediaQuery(BELOW_MD_QUERY);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setVisible(window.scrollY > 100);
    };
    if (!isMobile) {
      window.addEventListener("scroll", toggleVisibility);
    }
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, [isMobile]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <IconButton
      aria-label="Scroll to top"
      onClick={scrollToTop}
      size="lg"
      className={classnames(styles.button, { [styles.visible]: visible })}
    >
      <KeyboardArrowUpIcon />
    </IconButton>
  );
};

export default ScrollToTop;
