import type { ToolLink } from "@/constants/tools";

/** A navbar destination the Tools menu expands into. */
export type ToolsMenuItem = Pick<ToolLink, "to" | "label"> &
  Partial<Pick<ToolLink, "description" | "icon" | "group" | "isNew">>;

export type ToolsMenuProps = {
  items: ToolsMenuItem[];
  /** Current route, so the open tool and its trigger can be marked. */
  activePath: string;
};
