"use client";
import Cookies from "js-cookie";
import { useEffect, useState, type CSSProperties } from "react";
import Image from "@/components/Visitor/Photo";
import { errorTexts, guessLanguage } from "@/lib/error-texts";
import { RoomCat } from "../Hero/Cat";
import { Rain } from "../Hero/Rain";
import { lampClick } from "../Hero/scene-audio";
import { OBJECTS, place, ROOM, WINDOW } from "../Hero/scene.config";
import "../Page/pages.css";
import "./lost.css";

/** Tempo da lâmpada pegar antes de a página recarregar. */
const LIGHT_MS = 1100;
const MIDNIGHT = 0;
const LAMP = OBJECTS.find(({ id }) => id === "lamp");
const image = { alt: "", fill: true, priority: true, quality: 85, sizes: "(max-aspect-ratio: 3/2) 150vh, 100vw" };

/** Erro do servidor ou da página: o quarto fica no escuro, e acender o abajur tenta de novo. Não depende da API. */
export function Blackout({ digest }: { digest?: string }) {
  const [language] = useState(() => (typeof window === "undefined" ? "en" : guessLanguage(location.pathname, Cookies.get("preferredLanguage"), navigator.languages.join())));
  const [lighting, setLighting] = useState(false);
  const texts = errorTexts(language);
  useEffect(() => {
    if (!lighting) return;
    const timer = setTimeout(() => location.reload(), LIGHT_MS);
    return () => clearTimeout(timer);
  }, [lighting]);
  // Quando o layout do site quebra, o idioma da página cai junto com ele.
  useEffect(() => {
    document.documentElement.lang ||= language;
  }, [language]);
  const light = () => {
    if (lighting) return;
    lampClick(true);
    navigator.vibrate?.(12);
    setLighting(true);
  };
  return (
    <section className="page-top page-hero blackout" data-power={lighting ? "back" : "out"} style={{ "--night": 1 } as CSSProperties}>
      <div className="place" style={{ "--ratio": 1.5, "--fx": 0.42, "--fy": 0.4 } as CSSProperties}>
        <div className="place-stage">
          <div className="place-art" aria-hidden="true">
            <Image src={ROOM.night.off} {...image} alt="" />
            <Image src={ROOM.night.on} {...image} alt="" className="blackout-lit" />
          </div>
          <span className="blackout-window" style={place(WINDOW)} aria-hidden="true"><Rain /></span>
          <RoomCat hour={MIDNIGHT} label={texts.cat} />
          {LAMP && <button type="button" className="place-touch blackout-lamp" style={place(LAMP.rect)} aria-label={texts.light} data-tip={texts.light} onClick={light} />}
        </div>
      </div>
      <div className="page-hero-text">
        <h1 className="font-principal">{texts.darkTitle}</h1>
        <p>{texts.darkText}</p>
        <p className="lost-ways" aria-live="polite">
          <button type="button" className="btn btn-primary" onClick={light} aria-disabled={lighting}>{lighting ? texts.lighting : texts.light}</button>
          {/* Carga completa: o que quebrou pode ser o próprio layout. */}
          <a href={`/watch/${language}`} className="btn btn-outline">{texts.home}</a>
        </p>
        {digest && <p className="blackout-code">{texts.code}: {digest}</p>}
      </div>
    </section>
  );
}
