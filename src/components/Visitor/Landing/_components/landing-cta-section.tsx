"use client";
import { useState, type CSSProperties } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useWeather } from "@/hooks/use-weather";
import type { LandingTexts } from "@/services/uiTexts";
import { CLEAR } from "@/services/weather";
import type { OwnerResponse } from "@/types/owner";
import { arpeggio, isSoundOn, lampClick, meow } from "../../Hero/scene-audio";
import { StreetLife } from "../../Living/Life";
import { LivingImage } from "../../Living/LivingImage";
import type { HeroTexts } from "../../Hero/scene-texts";
import "./street.css";

interface LandingCtaSectionProps {
  texts: { cta: string; ctaBtn: string };
  owner: OwnerResponse;
  hero: HeroTexts;
  landing: LandingTexts;
  language: string;
}

/** A luz do quarto oscila; as nuvens de verdade ficam por conta do street.css. */
const LAMPS = { flicker: 0.45 };

/** Fim da visita: a rua do lado de fora, com uma única janela acesa (a do quarto do hero). */
export function LandingCtaSection({ texts, owner, hero, landing, language }: LandingCtaSectionProps) {
  const { raining } = useWeather(CLEAR);
  const [lit, setLit] = useState(true);
  const [songs, setSongs] = useState(0);
  const play = () => {
    arpeggio();
    setSongs(songs + 1);
  };
  const toggle = () => {
    lampClick(!lit);
    if (!lit && isSoundOn()) meow(0.6);
    setLit(!lit);
  };
  const street = raining ? "/hero/rua" : "/hero/rua-noite-limpa";
  const cvLink = language === "pt" ? owner.cvLinkPT : owner.cvLinkEN;
  const { availability } = owner;
  const openTo = availability && availability.status !== "unavailable" ? availability.openTo.map((kind) => hero.openTo[kind]).join(", ") : "";
  // O que um recrutador procura antes de escrever.
  const facts = [
    [landing.openToLabel, openTo],
    [landing.basedInLabel, landing.basedIn],
    [landing.replyLabel, owner.responseTimeHours ? hero.responseTime.replace("{hours}", String(owner.responseTimeHours)) : ""],
  ].filter(([, value]) => value);
  return (
    <div className="relative flex min-h-[100svh] flex-1 items-end overflow-hidden md:items-center">
      <div className="street absolute inset-0" data-lit={lit}>
        <div className="panel-street absolute inset-0">
          {/* A caixa tem a proporção da pintura: o que se posiciona em % cai no mesmo ponto em qualquer tela. */}
          <div className="street-art">
            <LivingImage src={`${street}-celular.jpg`} mask="/hero/mascara-rua-celular.png" motion={LAMPS} alt="" sizes="100vw" className="object-cover md:hidden" />
            <LivingImage src={`${street}.jpg`} mask="/hero/mascara-rua.png" motion={LAMPS} alt="" sizes="100vw" className="hidden object-cover md:block" />
            <span className="street-clouds" aria-hidden="true"><i /><i /><i /></span>
            <span className="street-moon" aria-hidden="true" />
            <StreetLife raining={raining} />
            <span className="street-dark" aria-hidden="true" />
            <button type="button" className="street-window" aria-label={landing.roomLight} aria-pressed={lit} data-tip={landing.roomLight} onClick={toggle} />
            {!raining && (
              <button type="button" className="street-player" aria-label={landing.streetPlayer} data-tip={landing.streetPlayer} onClick={play}>
                {songs > 0 && <span key={songs} aria-hidden="true">{["♪", "♫", "♩", "♪"].map((note, n) => <i key={n} style={{ "--n": n } as CSSProperties}>{note}</i>)}</span>}
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="street-text relative w-full px-6 pb-[max(3.5rem,8svh)] md:ml-[54%] md:w-[40%] md:p-0">
      <p className="act font-principal mb-4 text-[clamp(2.1rem,min(4vw,8svh),3.6rem)] leading-[1.08] text-balance text-foreground" style={{ "--i": 4 } as CSSProperties}>{texts.cta}</p>
      <p className="act mb-6 max-w-[46ch] text-pretty text-foreground/90" style={{ "--i": 5 } as CSSProperties}>{landing.ctaPitch}</p>
      <dl className="act mb-7 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[0.95rem] leading-snug" style={{ "--i": 6 } as CSSProperties}>
        {facts.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-roxo100">{label}</dt>
            <dd className="text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="act flex flex-wrap items-center gap-x-6 gap-y-3" style={{ "--i": 7 } as CSSProperties}>
      <a
        href={
          language === "pt"
            ? "https://docs.google.com/forms/d/e/1FAIpQLSczC9kJC83PaHzbZ6Wm9qQW8AhqBqu-i2ZDo_UDXvUlNWMCCQ/viewform?usp=dialog"
            : "https://docs.google.com/forms/d/e/1FAIpQLSe0Rowb2t9yfThken7OnlsaXo9dPO44beQzszW7hdina56VIA/viewform?usp=dialog"
        }
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-primary"
      >
        {texts.ctaBtn}
        <ArrowUpRightIcon aria-hidden="true" weight="bold" className="btn-icon" />
      </a>
      {cvLink && <a href={cvLink} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">{owner.buttons.curriculo}</a>}
      </div>
      </div>
    </div>
  );
}
