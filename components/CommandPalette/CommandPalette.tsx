"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CommandPalette as UirCommandPalette } from "uireload";
import { useAuth } from "@/contexts/authContext";
import { useBackToClose } from "@/hooks/Common/useBackToClose";
import { useToolLinks } from "@/hooks/Navigation/useToolLinks";
import { buildCommandItems } from "./commands";

type Props = {
  open: boolean;
  onClose: () => void;
};

/**
 * Finds every page by typing: the signed-in workspace, every calculator and the general
 * pages. The shortcuts that open it live in `CommandPaletteProvider`.
 */
const CommandPalette = ({ open, onClose }: Props) => {
  const router = useRouter();
  useBackToClose(open, onClose);
  const { status } = useAuth();
  const tools = useToolLinks();

  const items = useMemo(
    () =>
      buildCommandItems({
        tools,
        isAuthenticated: status === "authenticated",
      }).map(({ to, label, hint, section, icon: Icon, keywords }) => ({
        id: `${section}-${to}`,
        label,
        description: hint,
        group: section,
        icon: <Icon size="1.25rem" />,
        keywords: keywords ? [keywords] : undefined,
        onSelect: () => router.push(to),
      })),
    [router, status, tools],
  );

  return (
    <UirCommandPalette
      empty={(query) => `No page matches “${query}”.`}
      hotkey={null}
      items={items}
      label="Search pages and calculators"
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      open={open}
      placeholder="Search pages and calculators…"
    />
  );
};

export default CommandPalette;
