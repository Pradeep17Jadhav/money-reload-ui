"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import classnames from "classnames";
import Link from "next/link";
import { useTheme } from "@mui/material";

import styles from "./CalculatorBannerItem.module.css";

type Props = {
  className?: string;
  /** An illustration; ignored when `icon` is given. */
  img?: string;
  /** A glyph drawn in the brand colour, preferred over the image. */
  icon?: ReactNode;
  /** A short tag next to the label, such as "New". */
  badge?: string;
  label: string;
  path: string;
  desciption?: string;
  shape?: "square" | "rectangular";
};

const convertImgSrcToDark = (img: string) => {
  const parts = img.split(".");
  return `${parts[0]}-dark.${parts[1]}`;
};

const CalculatorBannerItem = ({
  className,
  img,
  icon,
  badge,
  label,
  path,
  desciption,
}: Props) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Link href={path} passHref className={styles.link}>
      <div className={classnames(styles.container, className)}>
        {icon ? (
          <span className={classnames(styles.icon, styles.glyph)} aria-hidden="true">
            {icon}
          </span>
        ) : img ? (
          <span className={styles.icon}>
            <Image
              className={styles.img}
              src={isDark ? convertImgSrcToDark(img) : img}
              alt={label}
              width="64"
              height="64"
            />
          </span>
        ) : null}
        <h5 className={styles.label}>
          {label}
          {badge && <span className={styles.badge}>{badge}</span>}
        </h5>
        {!!desciption && <p className={styles.description}>{desciption}</p>}
      </div>
    </Link>
  );
};

export default CalculatorBannerItem;
