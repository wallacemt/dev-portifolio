import { useEffect, type RefObject } from "react";

/** Marca `data-away` enquanto a tela está longe da vista: o CSS (globals.css) pausa as animações dela. Sem isso, a landing inteira anima o tempo todo. */
export function useAway(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => el.toggleAttribute("data-away", !entry.isIntersecting), { rootMargin: "15% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
}
