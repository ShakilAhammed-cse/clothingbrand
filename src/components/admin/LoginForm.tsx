"use client";
import { useState } from "react";
import { Field } from "@/components/Field";
import { site } from "@/data/site";
import { post } from "@/lib/post";

export function LoginForm({ ready }: { ready: boolean }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true });
    const res = await post("/api/admin/login", body);
    if (res.error !== undefined) setState({ error: res.error });
    else window.location.assign("/admin");
  };
  return (
    <main className="login">
      <form onSubmit={submit}>
        <h1>{site.name} admin</h1>
        {!ready && <p className="note">No admin password is set. Add ADMIN_PASSWORD (at least 8 characters) as the README explains, then restart the site.</p>}
        <Field label="Name" name="user" autoComplete="username" autoCapitalize="none" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <button className="btn btn-ink" disabled={state.busy || !ready}>{state.busy ? "Signing in" : "Sign in"}</button>
      </form>
    </main>
  );
}
