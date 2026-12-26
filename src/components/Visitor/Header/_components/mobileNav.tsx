"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { LenguagesResponse } from "@/types/utilis";
import { Flag } from "./flag";
import { useNav } from "./use-nav";
import "./mobileNav.css";

interface MobileNavProps {
  menuItens: { name: string; path: string }[];
  languages: LenguagesResponse;
}

/** Rolar mais que isso com o menu aberto é querer voltar para a página. */
const LEAVE_PX = 48;

/**
 * Celular e tablet em pé: uma pílula de vidro que diz onde a pessoa está.
 * Ao tocar, a própria pílula cresce e vira o menu; a página desfoca atrás.
 */
export const MobileNav = ({ menuItens, languages }: MobileNavProps) => {
  const [open, setOpen] = useState(false);
  const { language, setLenguage } = useLanguage();
  const nav = useNav(language);
  const button = useRef<HTMLButtonElement>(null);
  const place = menuItens.find(({ path }) => path !== "/" && nav.active(path));

  useEffect(() => {
    if (!open) return;
    const from = scrollY;
    const leave = () => Math.abs(scrollY - from) > LEAVE_PX && setOpen(false);
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener("scroll", leave, { passive: true });
    addEventListener("keydown", key);
    return () => {
      removeEventListener("scroll", leave);
      removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className="pocket-space lg:hidden" data-open={open}>
      <div className="pocket-veil" aria-hidden="true" onClick={() => setOpen(false)} />
      <nav className="pocket pointer-events-auto" aria-label="Menu">
        <button ref={button} type="button" className="pocket-bar" aria-label={place ? `Menu: ${place.name}` : "Menu"} aria-expanded={open} aria-controls="pocket-sheet" onClick={() => setOpen(!open)}>
          <span className="pocket-place" aria-hidden="true">
            <span className="font-principal" data-shown={open || !place}>Wallace<b>.Dev</b></span>
            {place && <span key={place.path} data-shown={!open}>{place.name}</span>}
          </span>
          <span className="pocket-strings" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <div id="pocket-sheet" className="pocket-sheet" inert={!open}>
          <div>
            <ul>
              {menuItens.map(({ name, path }, index) => (
                <li key={path} style={{ "--n": index } as CSSProperties}>
                  <Link
                    href={nav.href(path)}
                    aria-current={nav.active(path) ? "page" : undefined}
                    className="font-principal"
                    onClick={(event) => {
                      setOpen(false);
                      nav.click(path)(event);
                    }}
                  >
                    {name}
                    <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q50 6 100 6" vectorEffect="non-scaling-stroke" /></svg>
                  </Link>
                </li>
              ))}
            </ul>
            {languages && (
              <div className="pocket-languages" role="group" aria-label="Language" style={{ "--n": menuItens.length } as CSSProperties}>
                {Object.entries(languages.translation[0]).map(([code, { nativeName }]) => (
                  <button key={code} type="button" lang={code} aria-label={nativeName} data-tip={nativeName} aria-pressed={code === language} onClick={() => { setOpen(false); setLenguage(code); }}><Flag code={code} /></button>
                ))}
              </div>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
};
