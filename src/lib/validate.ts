const banglaDigits = "০১২৩৪৫৬৭৮৯";

/** Accepts 01712345678, +8801712345678 and Bangla digits. Returns 01XXXXXXXXX or null. */
export function phone(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const digits = input.replace(/[০-৯]/g, (d) => String(banglaDigits.indexOf(d))).replace(/[\s()-]/g, "");
  return digits.match(/^(?:\+?88)?(01[3-9]\d{8})$/)?.[1] ?? null;
}

export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
