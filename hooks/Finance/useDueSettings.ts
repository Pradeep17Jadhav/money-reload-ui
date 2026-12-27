"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { deliveryText, draftOf, readAlerts } from "@/components/Dues/dueAlerts";
import type { DueSettingsDraft } from "@/components/Dues/DueSettingsFields";
import { useAuth } from "@/contexts/authContext";
import { getDueSettings, saveDueSettings } from "@/services/finance/dues";
import type { DueSource } from "@/types/contracts/enums.generated";
import type { DueAlert, DueSettings, DueSettingsPatch } from "@/types/DueTypes";

const EMPTY: DueSettings = { alerts: null, color: null, category: null };

type Status = "ready" | "loading" | "failed";

/** What a form needs to edit the Tasks settings of the record it saves. */
export type DueSettingsForm = ReturnType<typeof useDueSettings>;

/**
 * The Tasks settings (category, colour, alerts) inside the edit form of an item. They are a record
 * of their own, saved after the item, which has to exist first.
 */
export const useDueSettings = (source: DueSource) => {
  const { authorisedRequest } = useAuth();
  const [base, setBase] = useState<DueSettings>(EMPTY);
  const [draft, setDraft] = useState<DueSettingsDraft>({ category: null, color: null, drafts: [] });
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [status, setStatus] = useState<Status>("ready");
  const [notice, setNotice] = useState<string | null>(null);
  /** Tells an answer for a form that was closed or reopened since. */
  const ticket = useRef(0);

  /** Starts on an item, or on a new one with `null`. `fallback` shows while it has no alerts. */
  const open = useCallback(
    async (sourceId: string | null, fallback: DueAlert[] = []) => {
      const mine = (ticket.current += 1);
      const show = (settings: DueSettings) => {
        const alerts = settings.alerts ?? fallback;
        setBase({ ...settings, alerts });
        setDraft({
          category: settings.category,
          color: settings.color,
          drafts: alerts.map(draftOf),
        });
      };

      setErrors({});
      setNotice(null);
      show(EMPTY);
      setStatus(sourceId === null ? "ready" : "loading");
      if (sourceId === null) return;

      try {
        const settings = await getDueSettings(authorisedRequest, { source, sourceId });
        if (ticket.current !== mine) return;
        show(settings);
        setStatus("ready");
      } catch {
        if (ticket.current === mine) setStatus("failed");
      }
    },
    [authorisedRequest, source],
  );

  const validate = useCallback((): boolean => {
    const next = readAlerts(draft.drafts).errors;
    setErrors(next);

    return Object.keys(next).length === 0;
  }, [draft.drafts]);

  /** Saves what changed. The item itself is saved by now, so a failure is a notice, not an error.
   * Resolves to that notice, for a form that leaves the page. */
  const save = useCallback(
    async (sourceId: string): Promise<string | null> => {
      if (status !== "ready") return null;
      const { alerts } = readAlerts(draft.drafts);
      const had = base.alerts ?? [];
      // An edited expense may start a new series, which has none of the settings of the old one.
      const isMoved = source === "expense" && (had.length > 0 || base.color !== null);
      const patch: DueSettingsPatch = {
        ...(isMoved || JSON.stringify(alerts) !== JSON.stringify(had) ? { alerts } : {}),
        ...(isMoved || draft.color !== base.color ? { color: draft.color } : {}),
        ...(draft.category !== base.category ? { category: draft.category } : {}),
      };
      if (Object.keys(patch).length === 0) return null;

      let message: string | null;
      try {
        const problem = deliveryText(
          await saveDueSettings(authorisedRequest, { source, sourceId }, patch),
        );
        message = problem && `Saved. ${problem}`;
      } catch {
        message = "The item is saved, but its Tasks settings are not. Edit it to set them again.";
      }
      setNotice(message);

      return message;
    },
    [authorisedRequest, base, draft, source, status],
  );

  return useMemo(
    () => ({
      source,
      draft,
      setDraft,
      errors,
      status,
      notice,
      clearNotice: () => setNotice(null),
      open,
      validate,
      save,
    }),
    [draft, errors, notice, open, save, source, status, validate],
  );
};
