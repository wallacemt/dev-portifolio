"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { Separator } from "@/components/ui/separator";
import type { LenguagesResponse } from "@/types/utilis";
import { LanguageSelector } from "./languageSelector";
import { MobileNav } from "./mobileNav";
import { useNav } from "./use-nav";
import "./header.css";

interface NavItemsProps {
  menuItens: { name: string; path: string }[];
  languages: LenguagesResponse;
  language: string;
}

/** As letras do nome sobem uma a uma, como teclas. */
const Keys = ({ word, from = 0 }: { word: string; from?: number }) => [...word].map((letter, i) => <i key={i} style={{ transitionDelay: `${(i + from) * 28}ms` }}>{letter}</i>);

export const NavItems = ({ menuItens, languages, language }: NavItemsProps) => {
  const nav = useNav(language);
  const list = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [bow, setBow] = useState<{ x: number; width: number } | null>(null);
  const active = menuItens.findIndex(({ path }) => nav.active(path));
  const at = hovered ?? active;

  // O arco corre até o item sob o ponteiro e volta para a seção em cena.
  useLayoutEffect(() => {
    const place = () => {
      const item = list.current?.children[at] as HTMLElement | undefined;
      setBow(at >= 0 && item?.offsetWidth ? { x: item.offsetLeft, width: item.offsetWidth } : null);
    };
    place();
    void document.fonts?.ready.then(place);
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [at, menuItens]);

  return (
    <>
      <nav className="nav-glass glass pointer-events-auto relative z-30 mx-auto mt-4 hidden h-12 max-w-fit items-center justify-between gap-4 rounded-full border border-border px-6 py-3 lg:flex">
        <Link href={nav.href("/")} onClick={nav.click("/")} className="nav-name font-principal text-2xl xl:text-4xl" aria-label="Wallace.Dev">
          <span aria-hidden="true"><Keys word="Wallace" /><b><Keys word=".Dev" from={7} /></b></span>
        </Link>
        <Separator orientation="vertical" className="border-1 border-roxo100/50" />
        <ul ref={list} className="nav-items flex items-center justify-center gap-5 xl:gap-7" onPointerLeave={() => setHovered(null)}>
          {menuItens.map((item, index) => (
            <li key={item.path} onPointerEnter={({ pointerType }) => pointerType === "mouse" && setHovered(index)}>
              <Link href={nav.href(item.path)} onClick={nav.click(item.path)} className="nav-item" aria-current={index === active ? "page" : undefined}>
                {item.name}
              </Link>
            </li>
          ))}
          <li aria-hidden="true" className="nav-bow" data-on={Boolean(bow)} style={bow ? { width: bow.width, translate: `${bow.x}px 0` } : undefined}>
            {/* Refeito a cada item: a corda vibra de novo. */}
            <svg key={at} viewBox="0 0 100 12" preserveAspectRatio="none"><path d="M0 6Q50 6 100 6" vectorEffect="non-scaling-stroke" /></svg>
          </li>
        </ul>
        {languages && <LanguageSelector translations={languages.translation[0]} />}
      </nav>
      <MobileNav menuItens={menuItens} languages={languages} />
    </>
  );
};
