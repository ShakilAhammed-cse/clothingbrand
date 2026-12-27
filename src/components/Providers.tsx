"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { UiProvider, useUi } from "@/lib/ui";

function ScrollGuard() {
  const lenis = useLenis();
  const { panel, open } = useUi();
  const path = usePathname();
  useEffect(() => { if (panel) lenis?.stop(); else lenis?.start(); }, [panel, lenis]);
  useEffect(() => { open(null); }, [path, open]);
  return null;
}

/** Someone coming back to an old tab gets the current products and prices. */
function KeepFresh() {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const check = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 20000) return;
      last = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [router]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <UiProvider>
        <ReactLenis root options={{ lerp: 0.12, anchors: true }} />
        <ScrollGuard />
        <KeepFresh />
        {children}
      </UiProvider>
    </MotionConfig>
  );
}
