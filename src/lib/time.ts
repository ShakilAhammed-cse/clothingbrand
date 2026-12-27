const zone = { timeZone: "Asia/Dhaka" } as const;
export const dayKey = (t: number) => new Date(t).toLocaleDateString("en-CA", zone);
export const when = (t: number) => new Date(t).toLocaleString("en-GB", { ...zone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
export const shortDay = (t: number) => new Date(t).toLocaleDateString("en-GB", { ...zone, day: "numeric", month: "short" });
