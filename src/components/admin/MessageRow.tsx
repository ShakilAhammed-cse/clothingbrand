"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Message } from "@/data/orders";
import { post } from "@/lib/post";
import { when } from "@/lib/time";
import { waLink } from "@/lib/url";

export function MessageRow({ m }: { m: Message }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const act = async (method: "POST" | "DELETE") => {
    if (method === "DELETE" && !confirm(`Delete the message from ${m.name} for good?`)) return;
    const res = await post("/api/admin/message", { id: m.id, read: !m.read }, method);
    setError(res.error ?? "");
    router.refresh();
  };
  return (
    <li data-new={!m.read}>
      <header><b>{m.name}</b><small>{when(m.at)}</small></header>
      <p>{m.text}</p>
      <div><a href={`tel:${m.phone}`}>{m.phone}</a><a href={waLink(m.phone)} target="_blank" rel="noreferrer">WhatsApp</a>
        <button onClick={() => act("POST")}>{m.read ? "Mark as new" : "Mark as answered"}</button><button onClick={() => act("DELETE")}>Delete</button></div>
      {error && <p className="error" role="alert">{error}</p>}
    </li>
  );
}
