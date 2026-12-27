import { getSettings, liveProducts } from "@/server/shop";
import { ShopProvider } from "@/lib/shop";
import { CartSheet } from "./CartSheet";
import { Chat } from "./Chat";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Providers } from "./Providers";
import { SearchSheet } from "./SearchSheet";

/** Everything around a customer page: header, footer, bag, search and chat. */
export async function ShopFrame({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([liveProducts(), getSettings()]);
  return (
    <ShopProvider products={products} settings={settings}>
      <style>{`:root{--accent:${/^#[0-9a-f]{6}$/i.test(settings.accent) ? settings.accent : "#ff5a3c"}}`}</style>
      <a className="skip" href="#main">Skip to content</a>
      <Providers>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CartSheet />
        <SearchSheet />
        <Chat />
      </Providers>
    </ShopProvider>
  );
}
