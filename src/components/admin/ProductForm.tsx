"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ImagePlus, X } from "lucide-react";
import { Field } from "@/components/Field";
import { colorHex, departments, productTypes, type Color, type Department, type Product } from "@/data/products";
import { latinDigits } from "@/lib/search";
import { post } from "@/lib/post";

const sizeSets = [
  { label: "S to XL", sizes: ["S", "M", "L", "XL"] },
  { label: "Waist", sizes: ["30", "32", "34", "36"] },
  { label: "Kids", sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"] },
  { label: "Shoes", sizes: ["39", "40", "41", "42", "43"] },
  { label: "One size", sizes: ["Free size"] },
];

/** Makes phone photos small before sending them, so the shop stays fast. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.84));
  if (!blob) throw new Error("empty");
  // Safari cannot write WebP and gives a big PNG, so use JPEG there.
  return blob.type === "image/webp" ? blob : new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.86));
}

const whole = (v: string) => { const t = latinDigits(v).replace(/[৳,\s]/g, ""); return /^\d+$/.test(t) ? Number(t) : NaN; };

export function ProductForm({ product: p }: { product?: Product }) {
  const router = useRouter();
  const [images, setImages] = useState(p?.images ?? []);
  const [depts, setDepts] = useState<Department[]>(p?.departments ?? []);
  const [sizes, setSizes] = useState((p?.sizes ?? sizeSets[0].sizes).join(", "));
  const [colors, setColors] = useState<Color[]>(p?.colors ?? []);
  const [stock, setStock] = useState<Record<string, string>>(Object.fromEntries(Object.entries(p?.stock ?? {}).map(([k, n]) => [k, String(n)])));
  const [first] = useState(stock);
  const [uploading, setUploading] = useState(0);
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  const sizeList = [...new Set(sizes.split(",").map((s) => s.trim()).filter(Boolean))];

  const upload = async (files: File[]) => {
    setState({});
    setUploading((n) => n + files.length);
    for (const file of files) {
      let error = "";
      try {
        const res = await fetch("/api/admin/image", { method: "POST", body: await shrink(file) });
        const data = await res.json();
        if (res.ok) setImages((l) => [...l, data.path]); else error = data.error;
      } catch { error = `${file.name} could not be read. Use a JPG, PNG or WebP photo.`; }
      if (error) setState({ error });
      setUploading((n) => n - 1);
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.busy || uploading) return;
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const counts: Record<string, number | null> = {};
    for (const s of sizeList) {
      const now = (stock[s] ?? "").trim();
      if (p && now === (first[s] ?? "")) continue; // Untouched: orders may have changed it while this page was open.
      const n = now ? whole(now) : null;
      if (Number.isNaN(n)) { setState({ error: `The stock for size ${s} must be a whole number.` }); return; }
      counts[s] = n;
    }
    const oldPrice = get("oldPrice").trim() ? whole(get("oldPrice")) : 0;
    if (Number.isNaN(oldPrice)) { setState({ error: "Write the old price in taka, without decimals." }); return; }
    setState({ busy: true });
    const res = await post<{ slug: string }>("/api/admin/product", {
      slug: p?.slug, name: get("name"), price: whole(get("price")), oldPrice, type: get("type"), departments: depts,
      question: get("question"), description: get("description"), images, sizes: sizeList, colors, stock: counts, featured: f.has("featured"), active: f.has("active"),
    });
    if (res.error !== undefined) { setState({ error: res.error }); return; }
    router.push("/admin/products");
    router.refresh();
  };

  const del = async () => {
    if (!p || !confirm(`Delete ${p.name} for good? To take it out of the shop for a while, untick “Show in the shop” instead.`)) return;
    setState({ busy: true });
    const res = await post("/api/admin/product", { slug: p.slug }, "DELETE");
    if (res.error !== undefined) { setState({ error: res.error }); return; }
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form className="edit" onSubmit={submit} noValidate>
      <section className="box">
        <h2>Photos</h2>
        <div className="photos">
          {images.map((src, i) => (
            <div key={src} className="photo"><Image src={src} alt={`Photo ${i + 1}`} fill sizes="160px" />
              {i === 0 ? <small>Main</small> : <button type="button" onClick={() => setImages((l) => { const n = [...l]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} aria-label={`Move photo ${i + 1} forward`}><ArrowLeft /></button>}
              <button type="button" className="photo-x" onClick={() => setImages((l) => l.filter((x) => x !== src))} aria-label={`Remove photo ${i + 1}`}><X /></button></div>
          ))}
          {images.length + uploading < 8 && (
            <label className="photo photo-add" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload([...e.dataTransfer.files].slice(0, 8 - images.length)); }}>
              <input type="file" accept="image/*" multiple onChange={(e) => { const l = [...(e.target.files ?? [])].slice(0, 8 - images.length); e.target.value = ""; upload(l); }} />
              <ImagePlus /><span>{uploading ? "Uploading" : "Add photos"}</span></label>
          )}
        </div>
      </section>

      <section className="box form-grid">
        <h2>Details</h2>
        <Field label="Name" name="name" defaultValue={p?.name} maxLength={80} />
        <div className="two">
          <Field label="Price in taka" name="price" inputMode="numeric" defaultValue={p?.price} />
          <Field label="Old price (optional)" name="oldPrice" inputMode="numeric" defaultValue={p?.oldPrice} hint="Shows a Sale mark" />
        </div>
        <div className="two">
          <div className="field"><label htmlFor="type">Type</label><select id="type" name="type" defaultValue={p?.type ?? "Tops"}>{productTypes.map((t) => <option key={t}>{t}</option>)}</select></div>
          <fieldset><legend>For</legend><div className="checks">{departments.map((d) => <label key={d.id}><input type="checkbox" name="departments" value={d.id} checked={depts.includes(d.id)} onChange={(e) => setDepts((l) => (e.target.checked ? [...l, d.id] : l.filter((x) => x !== d.id)))} />{d.label}</label>)}</div></fieldset>
        </div>
        <Field area label="Description" name="description" defaultValue={p?.description} maxLength={1000} />
        <Field label="Question (optional)" name="question" defaultValue={p?.question} maxLength={60} hint="For example: Dinner on Friday? The shop answers হবে" />
      </section>

      <section className="box form-grid">
        <h2>Colours, sizes and stock</h2>
        <fieldset><legend>Colours</legend><div className="color-picks">{(Object.keys(colorHex) as Color[]).map((c) => (
          <label key={c}><input type="checkbox" checked={colors.includes(c)} onChange={(e) => setColors((l) => (e.target.checked ? [...l, c] : l.filter((x) => x !== c)))} /><i style={{ background: colorHex[c] }} />{c}</label>
        ))}</div></fieldset>
        <Field label="Sizes, with commas between" name="sizes" value={sizes} onChange={(e) => setSizes(e.target.value)} autoComplete="off" />
        <div className="presets">{sizeSets.map((s) => <button type="button" key={s.label} onClick={() => setSizes(s.sizes.join(", "))}>{s.label}</button>)}</div>
        <fieldset><legend>Pieces in stock</legend>
          <div className="stock">{sizeList.map((s) => <label key={s}><span>{s}</span><input inputMode="numeric" value={stock[s] ?? ""} onChange={(e) => setStock((o) => ({ ...o, [s]: e.target.value }))} placeholder="–" /></label>)}</div>
          <small className="quiet">Leave a size empty if you do not count it. It then never sells out.</small></fieldset>
      </section>

      <section className="box form-grid">
        <h2>Where it shows</h2>
        <label className="switch"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /><span>Show in the shop<small>Untick to hide it without deleting</small></span></label>
        <label className="switch"><input type="checkbox" name="featured" defaultChecked={p?.featured ?? true} /><span>Show in the big gallery on the home page<small>Up to 16 pieces with a photo, newest first</small></span></label>
      </section>

      <div className="save-row">
        {state.error && <p className="error" role="alert">{state.error}</p>}
        {p && <button type="button" className="btn delete" disabled={state.busy} onClick={del}>Delete</button>}
        <button className="btn btn-accent" disabled={state.busy || uploading > 0}>{state.busy ? "Saving" : uploading ? "Uploading photos" : p ? "Save changes" : "Put in the shop"}</button>
      </div>
    </form>
  );
}
