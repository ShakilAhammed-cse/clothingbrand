export type Zone = "dhaka" | "outside";

/** Everything here can be changed in the admin panel under Settings. These are the starting values. */
export type Settings = {
  phone: string; whatsapp: string; email: string; address: string; facebook: string; instagram: string;
  /** Delivery charge in taka. */
  feeDhaka: number; feeOutside: number;
  /** Orders from this amount get free delivery. 0 turns it off. */
  freeFrom: number;
  accent: string;
};

export const site = {
  name: "Hobe",
  bangla: "হবে",
  description: "Everyday clothes for men, women and kids, priced in taka and ordered in a minute.",
};

export const accents = [
  { name: "Krishnachura", hex: "#ff5a3c" },
  { name: "Rani pink", hex: "#ff6f9f" },
  { name: "Pistachio", hex: "#a9d77e" },
  { name: "Sky", hex: "#6fc3f2" },
  { name: "Sand", hex: "#dcc7a1" },
];

export const defaultSettings: Settings = {
  phone: "", whatsapp: "", email: "", address: "", facebook: "", instagram: "",
  feeDhaka: 80, feeOutside: 150, freeFrom: 0, accent: accents[0].hex,
};

export const zones: { id: Zone; label: string }[] = [{ id: "dhaka", label: "Inside Dhaka" }, { id: "outside", label: "Outside Dhaka" }];

export const deliveryFee = (s: Settings, zone: Zone, subtotal: number) =>
  s.freeFrom && subtotal >= s.freeFrom ? 0 : zone === "dhaka" ? s.feeDhaka : s.feeOutside;
