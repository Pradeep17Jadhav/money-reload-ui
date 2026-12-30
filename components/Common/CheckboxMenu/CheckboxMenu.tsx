"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { CheckboxGroup } from "uireload/components/checkbox-group";
import { ActionButton, Popover } from "@/components/Elements";

import styles from "./CheckboxMenu.module.css";

type Props = {
  /** What is chosen, such as "Kinds of investment". */
  label: string;
  options: { value: string; label: string; description?: ReactNode }[];
  /** The checked values. */
  value: string[];
  onChange: (value: string[]) => void;
  icon?: ReactNode;
  /** The words on the button. */
  children: ReactNode;
  testId?: string;
};

/** A button that opens a list of checkboxes, with one on top that checks or clears them all. */
const CheckboxMenu = ({ label, options, value, onChange, icon, children, testId }: Props) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  return (
    <>
      <ActionButton
        size="sm"
        variant="outline"
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
        data-testid={testId}
        startIcon={icon}
      >
        {children}
      </ActionButton>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        label={label}
      >
        {/* A fieldset puts its title over its own padding, so the room is around it. */}
        <div className={styles.options}>
          <CheckboxGroup
            label={label}
            selectAll
            options={options}
            value={value}
            onValueChange={onChange}
          />
        </div>
      </Popover>
    </>
  );
};

export default CheckboxMenu;
