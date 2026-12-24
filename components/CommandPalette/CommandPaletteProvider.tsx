"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useHotkey } from "uireload";
import CommandPalette from "./CommandPalette";

type CommandPaletteContextValue = {
  open: () => void;
  close: () => void;
  isOpen: boolean;
};

const CommandPaletteContext = createContext<CommandPaletteContextValue>({
  open: () => undefined,
  close: () => undefined,
  isOpen: false,
});

export const useCommandPalette = () => useContext(CommandPaletteContext);

/**
 * Owns the "jump anywhere" palette: Ctrl/Cmd + K (or "/" outside a field) opens it from
 * any page, and any component can open it through `useCommandPalette()`.
 */
export const CommandPaletteProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const toggle = () => setIsOpen((current) => !current);
  useHotkey("ctrl+k", toggle);
  useHotkey("meta+k", toggle);
  // Not while typing: useHotkey leaves a key without Ctrl or Cmd to the field that has the focus.
  useHotkey("/", open);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      <CommandPalette open={isOpen} onClose={close} />
    </CommandPaletteContext.Provider>
  );
};
