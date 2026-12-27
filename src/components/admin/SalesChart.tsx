"use client";
import { useState } from "react";
import { taka } from "@/lib/format";

type Day = { label: string; total: number; orders: number };

/** The next round number, so the top line has a readable label. */
function roundUp(n: number) {
  const base = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((m) => m * base).find((m) => m >= n)!;
}

export function SalesChart({ days }: { days: Day[] }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(...days.map((d) => d.total));
  if (!most) return <p className="quiet">The first order will start this chart.</p>;
  const top = roundUp(most);
  const shown = at === null ? null : days[at];
  return (
    <figure className="chart">
      <p className="chart-read" aria-live="polite">{shown ? <><b>{taka(shown.total)}</b> {shown.label}, {shown.orders} {shown.orders === 1 ? "order" : "orders"}</> : <><b>{taka(days.reduce((n, d) => n + d.total, 0))}</b> in 14 days</>}</p>
      <div className="chart-plot" onPointerLeave={() => setAt(null)}>
        {[top, top / 2, 0].map((v) => <span key={v} className="chart-line" style={{ bottom: `${(v / top) * 100}%` }}><i>{taka(v)}</i></span>)}
        <div className="chart-bars">
          {days.map((d, i) => (
            <button key={d.label} type="button" aria-label={`${d.label}: ${taka(d.total)}, ${d.orders} orders`} data-on={at === i} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}>
              <span style={{ height: `${(d.total / top) * 100}%` }} />
            </button>
          ))}
        </div>
      </div>
      <div className="chart-days" aria-hidden>{days.map((d, i) => <span key={d.label}>{(13 - i) % 3 === 0 ? d.label : ""}</span>)}</div>
      <details><summary>Show as a table</summary>
        <table><thead><tr><th>Day</th><th>Orders</th><th>Total</th></tr></thead><tbody>{days.map((d) => <tr key={d.label}><td>{d.label}</td><td>{d.orders}</td><td>{taka(d.total)}</td></tr>)}</tbody></table></details>
    </figure>
  );
}
