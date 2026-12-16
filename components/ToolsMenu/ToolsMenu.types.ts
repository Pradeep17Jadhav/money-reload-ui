import type { ToolLink } from "@/constants/tools";

/** A destination the calculators menu lists. */
export type ToolsMenuItem = Pick<ToolLink, "to" | "label"> &
  Partial<
    Pick<ToolLink, "description" | "icon" | "category" | "keywords" | "popular">
  >;

export type ToolsMenuProps = {
  items: ToolsMenuItem[];
  /** Current route, so the open tool and its trigger can be marked. */
  activePath: string;
  /** The trigger's text. */
  label?: string;
  /**
   * Where the panel opens: under the trigger, lined up with its right edge ("end"), or
   * spanning the nearest positioned bar ("bar"), for a trigger in the middle of a toolbar.
   */
  align?: "end" | "bar";
  className?: string;
};
