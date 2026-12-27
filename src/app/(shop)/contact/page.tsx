import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { taka } from "@/lib/format";
import { waLink } from "@/lib/url";
import { getSettings } from "@/server/shop";

export const metadata: Metadata = { title: "Contact and delivery", description: "Ask about a size, a colour or an order." };

const faqOf = (site: Awaited<ReturnType<typeof getSettings>>) => [
  { q: "How much is delivery?", a: `${taka(site.feeDhaka)} inside Dhaka and ${taka(site.feeOutside)} outside Dhaka.${site.freeFrom ? ` Orders from ${taka(site.freeFrom)} are delivered free.` : ""} It is added at checkout, before you confirm.` },
  { q: "How do I pay?", a: "In cash, when the delivery person hands you the parcel." },
  { q: "Do I need an account?", a: "No. Your bag and saved items stay in this browser, and an order only needs your name, number and address." },
  { q: "Where is my order?", a: "Open Track order at the bottom of any page and enter your order number and mobile number." },
  { q: "Can I change an order after placing it?", a: "We call to confirm every order. Tell us on that call and we will change it before it leaves." },
];

export default async function Contact() {
  const site = await getSettings();
  const faq = faqOf(site);
  return (
    <div className="shop">
      <header className="shop-head"><h1>Contact</h1></header>
      <div className="contact">
        <ContactForm />
        <div>
          {(site.phone || site.whatsapp || site.email || site.address) && (
            <address>{site.phone && <a href={`tel:${site.phone}`}>{site.phone}</a>}{site.whatsapp && <a href={waLink(site.whatsapp)}>WhatsApp {site.whatsapp}</a>}{site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}{site.address && <span>{site.address}</span>}</address>
          )}
          <h2 id="delivery">Delivery and payment</h2>
          <div className="faq">{faq.map((f) => <details key={f.q} name="faq"><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </div>
      </div>
    </div>
  );
}
