import type { ElementType } from "react";
import TagIcon from "uireload/icons/WalletOutlined";
import { findSubtag, findTag, tagLabel } from "@/constants/tags";
import type { SubtagId, TagId } from "@/constants/tags";
import { TAG_ICON_COMPONENTS } from "@/constants/tagIcons";
import type { ReminderColor } from "@/types/contracts/enums.generated";

const TAG_COLORS: Record<TagId, ReminderColor> = {
  food_and_drinks: "orange",
  transport: "gray",
  fuel: "amber",
  shopping: "pink",
  groceries: "green",
  home: "purple",
  entertainment: "indigo",
  events: "pink",
  travel: "blue",
  medical: "red",
  personal: "purple",
  fitness: "green",
  services: "teal",
  bills: "amber",
  subscriptions: "indigo",
  emi: "teal",
  investment: "indigo",
  support: "red",
  tax: "gray",
  children: "blue",
  income: "green",
  other: "gray",
};

/** How a tag is drawn: the icon of its subtag, else its own, and its colour. */
export const tagLook = (tagId: string | null | undefined, subtagId?: string | null) => {
  const tag = findTag(tagId as TagId | null | undefined);
  const subtag = tag ? findSubtag(tag.id, subtagId as SubtagId | null | undefined) : undefined;
  const icon: ElementType = (tag && TAG_ICON_COMPONENTS[(subtag ?? tag).icon]) || TagIcon;

  return {
    icon,
    label: tagLabel(tagId, subtagId),
    color: tag ? TAG_COLORS[tag.id] : ("teal" as ReminderColor),
  };
};
