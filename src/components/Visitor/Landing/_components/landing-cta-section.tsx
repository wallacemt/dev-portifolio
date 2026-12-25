"use client";
import { useState, type CSSProperties } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { useHour } from "@/hooks/use-hour";
import { useWeather } from "@/hooks/use-weather";
import type { LandingTexts } from "@/services/uiTexts";
import { CLEAR } from "@/services/weather";
import type { OwnerResponse } from "@/types/owner";
import { contactFacts } from "../../Contact/contact-data";
import { RequestLink } from "../../Contact/request-link";
import { arpeggio, isSoundOn, lampClick, meow } from "../../Hero/scene-audio";
import { nightAmount } from "../../Hero/scene-time";
import { StreetLife } from "../../Living/Life";
import { LivingImage } from "../../Living/LivingImage";
import type { HeroTexts } from "../../Hero/scene-texts";
import "./street.css";

interface LandingCtaSectionProps {
  owner: OwnerResponse;
  hero: HeroTexts;
  landing: LandingTexts;
  language: string;
  /** Hora de Salvador no servidor (`salvadorHour()`). */
  hour: number;
}

/** A luz do quarto oscila; as nuvens de verdade ficam por conta do street.css. */
const LAMPS = { flicker: 0.45 };
const BREEZE = { wind: 0.5 };

/** A mesma rua em cada luz: as pinturas têm o enquadramento idêntico e se dissolvem uma na outra. */
function Street({ src, night, opacity }: { src: string; night: boolean; opacity: number }) {
  const shared = { alt: "", sizes: "100vw", motion: night ? LAMPS : BREEZE };
  return (
    <span className="absolute inset-0" style={{ opacity }}>
      <LivingImage src={`${src}-celular.jpg`} mask="/hero/mascara-rua-celular.png" {...shared} className="object-cover [@media(min-aspect-ratio:1/1)]:hidden" />
      <LivingImage src={`${src}.jpg`} mask="/hero/mascara-rua.png" {...shared} className="hidden object-cover [@media(min-aspect-ratio:1/1)]:block" />
    </span>
  );
}

/** Fim da visita: a rua do lado de fora do quarto do hero, na luz da hora, e os dois jeitos de começar uma conversa. */
export function LandingCtaSection({ owner, hero, landing, language, hour }: LandingCtaSectionProps) {
  const { raining } = useWeather(CLEAR);
  const night = nightAmount(useHour(hour));
  const dark = night > 0.5;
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
  const cvLink = language === "pt" ? owner.cvLinkPT : owner.cvLinkEN;
  const ways = [
    { kind: "project", title: landing.ctaProject, hint: landing.ctaProjectHint },
    { kind: "recruiter", title: landing.ctaHire, hint: landing.ctaHireHint },
  ] as const;
  return (
    <div className="relative flex min-h-[100svh] flex-1 items-end overflow-hidden [@media(min-aspect-ratio:1/1)]:items-center">
      <div className="street absolute inset-0" data-lit={lit || !dark}>
        <div className="panel-street absolute inset-0">
          {/* A caixa tem a proporção da pintura: o que se posiciona em % cai no mesmo ponto em qualquer tela. */}
          <div className="street-art" data-gray={(raining && !dark) || undefined}>
            {night < 1 && <Street src="/hero/rua-dia" night={false} opacity={1} />}
            {night > 0 && <Street key={String(raining)} src={raining ? "/hero/rua" : "/hero/rua-noite-limpa"} night opacity={night} />}
            <span className="street-clouds" aria-hidden="true"><i /><i /><i /></span>
            {dark && !raining && <span className="street-moon" aria-hidden="true" />}
            <StreetLife raining={raining} />
            <span className="street-dark" aria-hidden="true" />
            {dark && <button type="button" className="street-window" aria-label={landing.roomLight} aria-pressed={lit} data-tip={landing.roomLight} onClick={toggle} />}
            {!raining && (
              <button type="button" className="street-player" aria-label={landing.streetPlayer} data-tip={landing.streetPlayer} onClick={play}>
                {songs > 0 && <span key={songs} aria-hidden="true">{["♪", "♫", "♩", "♪"].map((note, n) => <i key={n} style={{ "--n": n } as CSSProperties}>{note}</i>)}</span>}
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="street-text relative w-full">
        <h2 className="font-principal text-[clamp(2.2rem,min(4.3vw,7.6svh),4.1rem)] leading-[1.04] text-balance text-foreground">
          <span className="mask"><span className="act act-title block origin-bottom-left" style={{ "--i": 2 } as CSSProperties}>{landing.ctaTitle}</span></span>
        </h2>
        <p className="act max-w-[48ch] text-pretty text-foreground/90 md:text-[1.0625rem]" style={{ "--i": 4 } as CSSProperties}>{landing.ctaPitch}</p>
        <div className="street-ways">
          {ways.map(({ kind, title, hint }, index) => (
            <div key={kind} className="act" style={{ "--i": 5 + index } as CSSProperties}>
              <RequestLink language={language} request={{ kind }} className="street-way">
                <span><b>{title}</b><small>{hint}</small></span>
                <ArrowRightIcon aria-hidden="true" weight="bold" />
              </RequestLink>
            </div>
          ))}
        </div>
        <dl className="act street-facts" style={{ "--i": 7 } as CSSProperties}>
          {contactFacts(owner, hero, landing).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        {cvLink && <a href={cvLink} target="_blank" rel="noopener noreferrer" className="act btn btn-quiet justify-self-start" style={{ "--i": 8 } as CSSProperties}>{owner.buttons.curriculo}</a>}
      </div>
    </div>
  );
}
