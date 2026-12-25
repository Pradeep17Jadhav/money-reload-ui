"use client";

import classnames from "classnames";
import Link from "next/link";
import type { ElementType } from "react";
import { ActionCard } from "uireload";

import styles from "./CalculatorBannerItem.module.css";

type Props = {
  className?: string;
  icon: ElementType;
  label: string;
  path: string;
  description?: string;
};

/** One calculator on the hub: its icon, name and a line on what it answers. */
const CalculatorBannerItem = ({
  className,
  icon: Icon,
  label,
  path,
  description,
}: Props) => (
  <ActionCard
    className={classnames(styles.tile, className)}
    classNames={{
      body: styles.body,
      icon: styles.icon,
      title: styles.label,
      description: styles.description,
      arrow: styles.arrow,
    }}
    description={description}
    href={path}
    icon={<Icon />}
    linkComponent={Link}
    orientation="vertical"
    title={label}
  />
);

export default CalculatorBannerItem;
