/** Posts JSON and always resolves: either the data or a message that can be shown to the customer. */
export async function post<T>(url: string, body: unknown, method = "POST"): Promise<{ data: T; error?: undefined } | { data?: undefined; error: string; offline?: boolean; changed?: boolean }> {
  try {
    const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? { data } : { error: data.error ?? "Something went wrong. Please try again.", changed: data.changed };
  } catch {
    return { error: "No connection. Check your internet and try again.", offline: true };
  }
}
