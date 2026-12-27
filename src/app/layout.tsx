import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Anek_Latin } from "next/font/google";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/url";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/shop.css";
import "@/styles/pages.css";

const latin = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-latin" });
const bangla = Anek_Bangla({ subsets: ["bengali"], axes: ["wdth"], variable: "--font-bangla" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name}, clothes for men, women and kids`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", description: site.description },
};

export const viewport: Viewport = { themeColor: "#12201a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${latin.variable} ${bangla.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
