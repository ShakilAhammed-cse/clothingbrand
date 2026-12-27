const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
/** wa.me needs the country code and digits only. */
export const waLink = (n: string) => `https://wa.me/${n.replace(/\D/g, "").replace(/^0/, "880")}`;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
