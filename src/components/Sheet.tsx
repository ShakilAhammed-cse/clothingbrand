"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/** A native dialog, so focus trapping, Escape and the backdrop come from the browser. */
export function Sheet({ open, onClose, title, side = "right", children }: {
  open: boolean; onClose: () => void; title: string; side?: "right" | "left" | "top"; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`sheet sheet-${side}`} aria-label={title} onClose={onClose} data-lenis-prevent
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet-inner">
        <header className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}><X /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
