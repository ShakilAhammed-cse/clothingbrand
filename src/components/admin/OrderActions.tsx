"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Printer } from "lucide-react";
import { statuses, statusLabel, type Status } from "@/data/orders";
import { post } from "@/lib/post";

export function OrderActions({ id, status }: { id: string; status: Status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = async (next: Status) => {
    if (next === status || busy) return;
    if (next === "cancelled" && !confirm(`Cancel order ${id}? Counted stock goes back to the shop.`)) return;
    setBusy(true);
    const res = await post("/api/admin/order", { id, status: next });
    setError(res.error ?? "");
    router.refresh();
    setBusy(false);
  };
  return (
    <div className="order-actions no-print">
      <div className="stages" role="group" aria-label="Order status">{statuses.map((s) => <button key={s} aria-pressed={s === status} disabled={busy} onClick={() => change(s)}>{statusLabel[s]}</button>)}</div>
      <button className="btn btn-line" onClick={() => window.print()}><Printer /> Print slip</button>
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
