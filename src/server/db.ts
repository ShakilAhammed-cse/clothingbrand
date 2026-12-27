import "server-only";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Small table storage with two homes:
 * - Upstash Redis when its keys are set (Vercel). Free plan is enough for a small shop.
 * - JSON files in /data otherwise (your computer or a normal server).
 */
export type Table = "products" | "stock" | "orders" | "messages" | "meta";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = Boolean(url && token);

/** Vercel has no lasting disk, so without Redis nothing can be saved there. */
export const canSave = redis || !process.env.VERCEL;
export const storageKind = redis ? "redis" : canSave ? "files" : "none";

export class NoStorage extends Error {
  constructor() { super("The shop database is not connected yet."); }
}

async function send<T>(command: (string | number)[]): Promise<T> {
  const res = await fetch(url!, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error) throw new Error(`Database refused ${command[0]}, status ${res.status}`);
  return data.result as T;
}

const root = process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
const shared = globalThis as unknown as { hobeLock?: Promise<unknown> };

/** One file write at a time, so two orders in the same moment cannot overwrite each other. */
function locked<T>(work: () => Promise<T>): Promise<T> {
  if (!canSave) throw new NoStorage();
  const run = (shared.hobeLock ?? Promise.resolve()).then(work, work);
  shared.hobeLock = run.catch(() => {});
  return run;
}

type Rows = Record<string, unknown>;

async function readTable(table: Table): Promise<Rows> {
  if (!canSave) return {};
  let raw: string;
  try {
    raw = await readFile(path.join(root, `${table}.json`), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e;
  }
  return JSON.parse(raw);
}

async function writeTable(table: Table, rows: Rows) {
  await mkdir(root, { recursive: true });
  const file = path.join(root, `${table}.json`);
  await writeFile(`${file}.tmp`, JSON.stringify(rows, null, 1));
  // Windows can hold a file for a moment while another request reads it.
  for (let i = 0; ; i++) {
    try { await rename(`${file}.tmp`, file); return; } catch (e) {
      if (i >= 10) throw e;
      await new Promise((r) => setTimeout(r, 20 * (i + 1)));
    }
  }
}

export async function all<T>(table: Table): Promise<Record<string, T>> {
  if (!redis) return (await readTable(table)) as Record<string, T>;
  const flat = await send<string[]>(["HGETALL", `hobe:${table}`]);
  const rows: Record<string, T> = {};
  for (let i = 0; i < flat.length; i += 2) rows[flat[i]] = JSON.parse(flat[i + 1]);
  return rows;
}

export async function get<T>(table: Table, id: string): Promise<T | undefined> {
  if (!redis) { const rows = await readTable(table); return Object.hasOwn(rows, id) ? (rows[id] as T) : undefined; }
  const raw = await send<string | null>(["HGET", `hobe:${table}`, id]);
  return raw === null ? undefined : JSON.parse(raw);
}

export async function put(table: Table, rows: Rows) {
  const entries = Object.entries(rows);
  if (!entries.length) return;
  if (!canSave) throw new NoStorage();
  if (redis) { await send(["HSET", `hobe:${table}`, ...entries.flatMap(([k, v]) => [k, JSON.stringify(v)])]); return; }
  await locked(async () => writeTable(table, { ...(await readTable(table)), ...rows }));
}

export async function remove(table: Table, ids: string[]) {
  if (!ids.length) return;
  if (!canSave) throw new NoStorage();
  if (redis) { await send(["HDEL", `hobe:${table}`, ...ids]); return; }
  await locked(async () => {
    const rows = await readTable(table);
    for (const id of ids) delete rows[id];
    await writeTable(table, rows);
  });
}

/** Adds to a number in one step and returns the new value. */
export async function add(table: Table, id: string, by: number): Promise<number> {
  if (!canSave) throw new NoStorage();
  if (redis) return send<number>(["HINCRBY", `hobe:${table}`, id, by]);
  return locked(async () => {
    const rows = await readTable(table);
    const next = Number(rows[id] ?? 0) + by;
    await writeTable(table, { ...rows, [id]: next });
    return next;
  });
}

const counters = new Map<string, { n: number; until: number }>();

/** Counts how often something happened in a time window. Used to slow down guessing and spam. */
export async function hits(key: string, seconds: number): Promise<number> {
  if (redis) {
    const n = await send<number>(["INCR", `hobe:hits:${key}`]);
    if (n === 1) await send(["EXPIRE", `hobe:hits:${key}`, seconds]);
    return n;
  }
  const now = Date.now();
  if (counters.size > 5000) for (const [k, c] of counters) if (c.until < now) counters.delete(k);
  const c = counters.get(key);
  if (!c || c.until < now) { counters.set(key, { n: 1, until: now + seconds * 1000 }); return 1; }
  return ++c.n;
}

export async function clearHits(key: string) {
  if (redis) await send(["DEL", `hobe:hits:${key}`]);
  else counters.delete(key);
}

const imageId = /^[a-z0-9]{12,40}\.(webp|jpg|png)$/;

export async function putImage(id: string, bytes: Buffer) {
  if (!canSave) throw new NoStorage();
  if (!imageId.test(id)) throw new Error("Bad image name");
  if (redis) { await send(["SET", `hobe:image:${id}`, bytes.toString("base64")]); return; }
  await mkdir(path.join(root, "images"), { recursive: true });
  await writeFile(path.join(root, "images", id), bytes);
}

export async function getImage(id: string): Promise<Buffer | null> {
  if (!imageId.test(id)) return null;
  if (redis) { const raw = await send<string | null>(["GET", `hobe:image:${id}`]); return raw ? Buffer.from(raw, "base64") : null; }
  return readFile(path.join(root, "images", id)).catch(() => null);
}

export async function removeImage(id: string) {
  if (!imageId.test(id)) return;
  if (redis) await send(["DEL", `hobe:image:${id}`]);
  else await rm(path.join(root, "images", id), { force: true });
}
