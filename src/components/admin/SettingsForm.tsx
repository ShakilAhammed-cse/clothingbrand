"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/Field";
import { accents, type Settings } from "@/data/site";
import { latinDigits } from "@/lib/search";
import { post } from "@/lib/post";

const amount = (v: FormDataEntryValue | null) => { const t = latinDigits(String(v ?? "")).replace(/[৳,\s]/g, ""); return t === "" ? 0 : /^\d+$/.test(t) ? Number(t) : NaN; };

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const router = useRouter();
  const [accent, setAccent] = useState(s.accent);
  const [state, setState] = useState<{ busy?: boolean; error?: string; saved?: boolean }>({});
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.busy) return;
    const f = new FormData(e.currentTarget);
    setState({ busy: true });
    const res = await post("/api/admin/settings", { ...Object.fromEntries(f), feeDhaka: amount(f.get("feeDhaka")), feeOutside: amount(f.get("feeOutside")), freeFrom: amount(f.get("freeFrom")), accent });
    setState(res.error !== undefined ? { error: res.error } : { saved: true });
    if (res.error === undefined) router.refresh();
  };
  return (
    <form className="edit" onSubmit={submit} onChange={() => state.saved && setState({})} noValidate>
      <section className="box form-grid"><h2>Delivery</h2>
        <div className="three">
          <Field label="Inside Dhaka, taka" name="feeDhaka" inputMode="numeric" defaultValue={s.feeDhaka} />
          <Field label="Outside Dhaka, taka" name="feeOutside" inputMode="numeric" defaultValue={s.feeOutside} />
          <Field label="Free delivery from, taka" name="freeFrom" inputMode="numeric" defaultValue={s.freeFrom || ""} hint="Leave empty for no free delivery" />
        </div></section>
      <section className="box form-grid"><h2>How customers reach you</h2>
        <div className="two"><Field label="Phone" name="phone" type="tel" defaultValue={s.phone} maxLength={20} /><Field label="WhatsApp" name="whatsapp" type="tel" defaultValue={s.whatsapp} maxLength={20} /></div>
        <div className="two"><Field label="Email" name="email" type="email" defaultValue={s.email} maxLength={100} /><Field label="Address" name="address" defaultValue={s.address} maxLength={200} /></div>
        <div className="two"><Field label="Facebook link" name="facebook" type="url" defaultValue={s.facebook} placeholder="https://" maxLength={200} /><Field label="Instagram link" name="instagram" type="url" defaultValue={s.instagram} placeholder="https://" maxLength={200} /></div>
        <small className="quiet">Empty fields are not shown in the shop.</small></section>
      <section className="box form-grid"><h2>Shop colour</h2>
        <div className="accent-picks" role="group" aria-label="Shop colour">{accents.map((a) => <button type="button" key={a.hex} aria-pressed={a.hex === accent} onClick={() => { setAccent(a.hex); setState({}); }}><i style={{ background: a.hex }} />{a.name}</button>)}</div></section>
      <div className="save-row">{state.error && <p className="error" role="alert">{state.error}</p>}{state.saved && <p role="status">Saved. The shop shows it now.</p>}<button className="btn btn-accent" disabled={state.busy}>{state.busy ? "Saving" : "Save settings"}</button></div>
    </form>
  );
}
