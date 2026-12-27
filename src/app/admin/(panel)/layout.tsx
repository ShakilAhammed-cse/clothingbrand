import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/server/auth";
import { canSave } from "@/server/db";
import { allMessages, allOrders } from "@/server/shop";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [orders, messages] = await Promise.all([allOrders(), allMessages()]);
  return (
    <AdminShell orders={orders.filter((o) => o.status === "new").length} messages={messages.filter((m) => !m.read).length}>
      {!canSave && <p className="note">The shop database is not connected, so nothing can be saved and customers cannot order. README.md shows how to connect it in Vercel.</p>}
      {children}
    </AdminShell>
  );
}
