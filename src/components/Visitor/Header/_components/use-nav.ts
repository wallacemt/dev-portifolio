"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { scroller } from "../../Atmosphere/scroller";

/** Na landing, estes itens levam à seção em vez de trocar de página. `null` é o topo. */
const SECTIONS: Record<string, string | null> = {
  "/": null,
  "/projects": "projetos",
  "/skills": "skills",
  "/experience": "trajetoria",
  "/formation": "certificacoes",
};
const TRAVEL_S = 1.4;

const travel = (top: number) => {
  if (scroller.current) scroller.current.scrollTo(top, { duration: TRAVEL_S, force: true });
  else scrollTo({ top });
};

/** Para onde cada item leva e qual está em destaque: a página aberta ou, na landing, a seção em cena. */
export function useNav(language: string) {
  const path = usePathname();
  const home = `/watch/${language}`;
  const isHome = path === home;
  const [section, setSection] = useState<string | null>("/");

  useEffect(() => {
    if (!isHome) return;
    const watched = new Map<Element, string>();
    for (const [item, id] of Object.entries(SECTIONS)) {
      const el = id ? document.getElementById(id) : document.querySelector("[data-panel]");
      if (el) watched.set(el, item);
    }
    // As outras telas da landing não têm item: ali nada fica marcado.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const item = watched.get(target) ?? null;
          setSection((current) => (isIntersecting ? item : current === item ? null : current));
        }
      },
      { rootMargin: "-49% 0px -49% 0px" },
    );
    watched.forEach((_, el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome, path]);

  const href = (item: string) => (item === "/" ? home : home + item);
  const active = (item: string) => (isHome ? section === item : item !== "/" && path.startsWith(href(item)));
  const click = (item: string) => (event: MouseEvent) => {
    if (!isHome || !(item in SECTIONS) || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const id = SECTIONS[item];
    const el = id ? document.getElementById(id) : null;
    if (id && !el) return;
    event.preventDefault();
    travel(el ? el.getBoundingClientRect().top + scrollY : 0);
  };
  return { href, active, click };
}
