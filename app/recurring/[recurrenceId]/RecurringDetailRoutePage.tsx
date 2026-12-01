"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/authContext";
import AppShell from "@/components/Navigation/AppShell/AppShell";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { getRecurringItem, removeRecurringItem, createRecurringPayment } from "@/services/finance/recurring";
import type { RecurringItem } from "@/types/FinanceTypes";
import EmptyState from "@/components/Common/EmptyState/EmptyState";

const RecurringDetailPage = () => {
  const { authorisedRequest } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = String(params?.recurrenceId ?? "");
  const [item, setItem] = useState<RecurringItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true); setError(null);
      try {
        const res = await getRecurringItem(authorisedRequest, id);
        setItem(res);
      } catch (e) { setError(e instanceof Error ? e.message : "Failed to load"); }
      finally { setLoading(false); }
    })();
  }, [authorisedRequest, id]);

  const markPaid = async () => {
    if (!item) return;
    try {
      await createRecurringPayment(authorisedRequest, item.id, {
        dueDate: item.nextDueDate ?? item.anchorDate,
        amount: item.fixedAmount ?? 0,
      });
      const res = await getRecurringItem(authorisedRequest, id);
      setItem(res);
    } catch (e) { setError(e instanceof Error ? e.message : "Payment failed"); }
  };

  const remove = async () => {
    if (!window.confirm("Delete this recurring item?")) return;
    try {
      await removeRecurringItem(authorisedRequest, id);
      router.push("/recurringItems");
    } catch (e) { setError(e instanceof Error ? e.message : "Delete failed"); }
  };

  return (
    <AppShell>
      {loading ? <p>Loading…</p> : error ? <p style={{ color: "var(--loss)" }}>{error}</p> : !item ? (
        <EmptyState title="Not found" />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>{item.title}</h1>
          <div style={{ padding: 16, borderRadius: 12, background: "var(--background-secondary)", border: "1px solid var(--border-color)" }}>
            <div>Frequency: {item.frequency}</div>
            <div>Amount: {item.amountMode === "fixed" ? item.fixedAmount : "Variable"}</div>
            <div>Status: {item.status}</div>
            <div>Due state: {item.dueState}</div>
            <div>Next due: {item.nextDueDate ?? "—"}</div>
            <div>Days until due: {item.daysUntilDue ?? "—"}</div>
            {item.tagId && <div>Tag: {item.tagId} / {item.subtagId}</div>}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={markPaid} style={{ padding: "8px 16px", borderRadius: 8, background: "var(--primary)", color: "#fff", border: "none", cursor: "pointer" }}>Mark paid</button>
            <button onClick={remove} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid var(--border-color)", background: "transparent", cursor: "pointer" }}>Delete</button>
          </div>
        </div>
      )}
    </AppShell>
  );
};

const RecurringDetailRoutePage = () => (<RequireAuth><RecurringDetailPage /></RequireAuth>);
export default RecurringDetailRoutePage;
