"use client";

import { ColorPicker } from "uireload";
import TagField from "@/components/Common/TagField/TagField";
import {
  DUE_COLORS,
  DUE_SOURCE_INFO,
  TAGGED_SOURCES,
  colorNamed,
} from "@/constants/dues";
import type { DueSource, ReminderColor } from "@/types/contracts/enums.generated";
import AlertsField from "./AlertsField";
import { automaticAlertsText } from "./dueAlerts";
import type { AlertDraft } from "./dueAlerts";

import styles from "./DueDialogs.module.css";

const SWATCHES = Object.values(DUE_COLORS);

export type DueSettingsDraft = {
  /** "tagId:subtagId", or empty. */
  tag: string;
  color: ReminderColor | null;
  drafts: AlertDraft[];
};

type Props = {
  source: DueSource;
  value: DueSettingsDraft;
  onChange: (value: DueSettingsDraft) => void;
  /** What is wrong with an alert, by its key. */
  errors: Record<number, string>;
  /** The only date is one to know about, such as the day a deposit matures. */
  isEvent?: boolean;
  hasTime?: boolean;
  disabled?: boolean;
};

/** How an item looks on Tasks and when it is announced: tag, colour and Telegram alerts. */
const DueSettingsFields = ({
  source,
  value,
  onChange,
  errors,
  isEvent = false,
  hasTime = false,
  disabled,
}: Props) => (
  <div className={styles.stack} data-testid="due-settings">
    {TAGGED_SOURCES.includes(source) && (
      <TagField
        label="Tag on Tasks"
        clearable
        value={value.tag}
        onChange={(tag) => onChange({ ...value, tag })}
        disabled={disabled}
        testId="due-tag"
      />
    )}
    <div className={styles.colors}>
      <span className={styles.colorsLabel}>Colour on Tasks</span>
      <ColorPicker
        inline
        swatchesOnly
        swatches={SWATCHES}
        value={DUE_COLORS[value.color ?? DUE_SOURCE_INFO[source].color].value}
        onValueChange={(next) => onChange({ ...value, color: colorNamed(next) })}
        disabled={disabled}
      />
    </div>
    <AlertsField
      value={value.drafts}
      onChange={(drafts) => onChange({ ...value, drafts })}
      errors={errors}
      hasTime={hasTime}
      disabled={disabled}
    />
    <p className={styles.hint}>
      {value.drafts.length > 0
        ? "Alerts are sent for every date of this item, until it is paid or done."
        : `With no alerts here: ${automaticAlertsText(source, isEvent)}`}
    </p>
  </div>
);

export default DueSettingsFields;
