"use client";

import Link from "next/link";
import { ActionCard } from "uireload";
import type { ActionCardProps } from "uireload";

type Props = Omit<
  ActionCardProps,
  "href" | "linkComponent" | "rel" | "target"
> & {
  href: string;
};

/** A card that leads to another page of the app. Server pages can use it as it is. */
const LinkCard = (props: Props) => (
  <ActionCard {...props} linkComponent={Link} />
);

export default LinkCard;
