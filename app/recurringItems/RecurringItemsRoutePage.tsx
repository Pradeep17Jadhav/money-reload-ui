"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/authContext";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import { PATHS } from "@/constants/path";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import SegmentedTabs from "@/components/Common/SegmentedTabs/SegmentedTabs";
import EmptyState from "@/components/Common/EmptyState/EmptyState";
import RecurringItemCard from "@/components/Recurring/RecurringItemCard/RecurringItemCard";
import { listRecurringItems } from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";
import { getCached, setCached } from "@/helpers/localCache";
import styles from "./RecurringItemsRoutePage.module.css";

const FREQUENCY_GROUPS = ["daily", "weekly", "biweekly", "monthly", "bimonthly", "quarterly", "half_yearly", "yearly"];

const RecurringItemsPage = () => {
  const { authorisedRequest } = useAuth();
  const [tab, setTab] = useState<"active" | "paused" | "stopped">("active");
  const [items, setItems] = useState<RecurringItem[]>(() => getCached<RecurringItem[]>("recurringItems") ?? []);
  const [loading, setLoading] = useState(() => getCached<RecurringItem[]>("recurringItems") === null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const cached = getCached<RecurringItem[]>("recurringItems");
    if (cached) {
      setItems(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await listRecurringItems(authorisedRequest);
      const list = (res as { items?: RecurringItem[] }).items ?? [];
      setItems(list);
      setCached("recurringItems", list);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, [authorisedRequest]);
  useEffect(() => { load(); }, [load]);

  const filtered = items.filter((item) => item.status === tab);
  const grouped = FREQUENCY_GROUPS.map((freq) => ({
    freq,
    items: filtered.filter((item) => item.frequency === freq),
  })).filter((g) => g.items.length > 0);

  return (
    <AppShell>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Recurring Items</h1>
        {tab === "active" && (
          <Link href={PATHS.RECURRING_ITEMS_NEW} className={styles.addButton}>
            <AddIcon fontSize="small" />
            Add a new recurring expense
          </Link>
        )}
      </div>
      <SegmentedTabs
        options={[
          { value: "active", label: "Active" },
          { value: "paused", label: "Paused" },
          { value: "stopped", label: "Stopped" },
        ]}
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
      />
      <div style={{ marginTop: 16 }}>
        {error && <p style={{ color: "var(--loss)" }}>{error}</p>}
        {loading ? <p>Loading…</p> : filtered.length === 0 ? (
          <EmptyState title="No recurring items" description="Nothing in this tab." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {grouped.map((group) => (
              <div key={group.freq}>
                <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: 8, textTransform: "capitalize" }}>{group.freq.replace("_", " ")}</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {group.items.map((item) => <RecurringItemCard key={item.id} item={item} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

const RecurringItemsRoutePage = () => (<RequireAuth><RecurringItemsPage /></RequireAuth>);
export default RecurringItemsRoutePage;
