"use client";
import { createContext, useCallback, useContext, useState } from "react";

export type Panel = "cart" | "menu" | "search" | null;
const Ctx = createContext<{ panel: Panel; open: (p: Panel) => void }>({ panel: null, open: () => {} });

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const open = useCallback((p: Panel) => setPanel(p), []);
  return <Ctx.Provider value={{ panel, open }}>{children}</Ctx.Provider>;
}

export const useUi = () => useContext(Ctx);
