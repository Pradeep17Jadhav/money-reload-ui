"use client";

import Image from "next/image";
import classnames from "classnames";
import Link from "next/link";
import type { ElementType } from "react";
import { useTheme } from "@mui/material";

import styles from "./CalculatorBannerItem.module.css";

type Props = {
  className?: string;
  /** An illustration. Calculators without one show `icon` instead. */
  img?: string;
  icon?: ElementType;
  label: string;
  path: string;
  desciption?: string;
  shape?: "square" | "rectangular";
};
const CalculatorBannerItem = ({
  className,
  img,
  icon: Icon,
  label,
  path,
  desciption,
}: Props) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const convertImgSrcToDark = (img: string) => {
    const parts = img.split(".");
    return `${parts[0]}-dark.${parts[1]}`;
  };

  return (
    <Link href={path} passHref className={styles.link}>
      <div className={classnames(styles.container, className)}>
        <span className={styles.icon}>
          {img ? (
            <Image
              className={styles.img}
              src={isDark ? convertImgSrcToDark(img) : img}
              alt={label}
              width="64"
              height="64"
            />
          ) : Icon ? (
            <Icon className={styles.glyph} aria-hidden="true" />
          ) : null}
        </span>
        <h5 className={styles.label}>{label}</h5>
        {!!desciption && <p className={styles.description}>{desciption}</p>}
      </div>
    </Link>
  );
};

export default CalculatorBannerItem;
