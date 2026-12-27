import Link from "next/link";
import { ShopFrame } from "@/components/ShopFrame";

export default function NotFound() {
  return (
    <ShopFrame><section className="done">
      <div className="done-mark" lang="bn" aria-hidden>হবে না</div>
      <h1>This page is not here</h1>
      <p>The link may be old, or the piece may have left the shop.</p>
      <Link className="btn btn-ink" href="/shop">See what we have</Link>
    </section></ShopFrame>
  );
}
