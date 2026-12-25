"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Sai de cena ao descer a página e volta ao subir, ao focar um link ou perto do topo. */
export function HidingHeader({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let last = scrollY;
    const scroll = () => {
      const el = ref.current;
      const moved = scrollY - last;
      // Tremidas da rolagem suave não contam.
      if (!el || Math.abs(moved) < 6) return;
      last = scrollY;
      el.dataset.tucked = String(moved > 0 && scrollY > 120 && !el.contains(document.activeElement));
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => removeEventListener("scroll", scroll);
  }, []);
  return (
    <header ref={ref} onFocus={() => { if (ref.current) ref.current.dataset.tucked = "false"; }} className="site-header pointer-events-none sticky top-0 z-30 max-h-screen min-w-screen">
      {children}
    </header>
  );
}
