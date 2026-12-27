"use client";
import { useState } from "react";
import { post } from "@/lib/post";
import { Field } from "./Field";

export function ContactForm() {
  const [state, setState] = useState<{ busy?: boolean; error?: string; done?: boolean }>({});
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true });
    const res = await post<object>("/api/contact", body);
    setState(res.error !== undefined ? { error: res.error } : { done: true });
  };
  if (state.done) return (
    <div role="status" className="empty"><p>We have your message and will call you back.</p>
      <button className="btn btn-line" onClick={() => setState({})}>Write another</button></div>
  );
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <h2>Ask us anything</h2>
      <Field label="Name" name="name" autoComplete="name" maxLength={80} />
      <Field label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} />
      <Field area label="Message" name="message" maxLength={1500} />
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button className="btn btn-ink" disabled={state.busy}>{state.busy ? "Sending" : "Send message"}</button>
    </form>
  );
}
