"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ExternalLink, House, Inbox, LogOut, Package, Settings, Shirt } from "lucide-react";
import { site } from "@/data/site";
import { post } from "@/lib/post";

export function AdminShell({ orders, messages, children }: { orders: number; messages: number; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const links = [
    { href: "/admin", label: "Today", icon: House, n: 0 },
    { href: "/admin/orders", label: "Orders", icon: Package, n: orders },
    { href: "/admin/products", label: "Products", icon: Shirt, n: 0 },
    { href: "/admin/messages", label: "Messages", icon: Inbox, n: messages },
    { href: "/admin/settings", label: "Settings", icon: Settings, n: 0 },
  ];

  // New orders show up without reloading. Pages with a form keep what is being typed, because only server data refreshes.
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 30000);
    return () => clearInterval(id);
  }, [router]);

  return (
    <div className="shell">
      <aside className="side">
        <Link href="/admin" className="side-name">{site.name}</Link>
        <nav aria-label="Admin">
          {links.map(({ href, label, icon: Icon, n }) => {
            const on = href === "/admin" ? path === href : path.startsWith(href);
            return <Link key={href} href={href} aria-current={on ? "page" : undefined}><Icon /><span>{label}</span>{n > 0 && <b aria-label={`${n} new`}>{n}</b>}</Link>;
          })}
        </nav>
        <div className="side-end">
          <a href="/" target="_blank"><ExternalLink /><span>Open shop</span></a>
          <button onClick={async () => { await post("/api/admin/logout", {}); window.location.assign("/admin/login"); }}><LogOut /><span>Sign out</span></button>
        </div>
      </aside>
      <main className="panel-main">{children}</main>
    </div>
  );
}
