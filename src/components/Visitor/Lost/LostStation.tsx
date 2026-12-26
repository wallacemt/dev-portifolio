"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "@/components/Visitor/Photo";
import { errorTexts } from "@/lib/error-texts";
import { SITE_PAGES, seoTexts } from "@/lib/seo-texts";
import { VisitingCat } from "../Hero/Cat";
import { Rain } from "../Hero/Rain";
import { tuningStatic } from "../Hero/scene-audio";
import { salvadorHour } from "../Hero/scene-time";
import { DayNight } from "../Living/DayNight";
import { Dial } from "../Radio/RadioDisplay";
import { STATION } from "../Radio/station";
import view from "../Radio/radio-view.module.css";
import { FREQUENCIES, NOWHERE } from "./frequencies";
import { useSeek } from "./use-seek";
import "../Page/pages.css";
import "./lost.css";

const STATIC_MS = 520;

/** Página 404: o rádio do quarto fora de sintonia. Cada volta do botão pega uma página do site. */
export function LostStation({ language }: { language: string }) {
  const texts = errorTexts(language);
  const names = seoTexts(language);
  const [turns, setTurns] = useState(0);
  const [hour] = useState(salvadorHour);
  const hush = useRef<() => void>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // A primeira volta pega Projetos: o início já está no botão ao lado.
  const found = turns ? FREQUENCIES[turns % FREQUENCIES.length] : null;
  const mhz = useSeek(found?.mhz ?? null);

  useEffect(() => () => {
    clearTimeout(timer.current);
    hush.current?.();
  }, []);

  const tune = () => {
    clearTimeout(timer.current);
    hush.current?.();
    hush.current = tuningStatic();
    timer.current = setTimeout(() => hush.current?.(), STATIC_MS);
    navigator.vibrate?.(12);
    setTurns(turns + 1);
  };
  const pageOf = (page: keyof typeof SITE_PAGES) => `/watch/${language}${SITE_PAGES[page]}`;

  return (
    <section className={`${view.view} page-top lost`} style={{ position: "relative", width: "calc(100% + 48px)", marginInline: -24, height: "100svh", zIndex: 0 }}>
      <title>{`${texts.lostTitle} | Wallace Santana`}</title>
      <DayNight hour={hour} place="shore" priority>
        {({ night, raining }) => (
          <>
            {raining && <Rain />}
            <div className={view.sill} style={{ "--night": night } as CSSProperties}>
              <div className={`${view.still} lost-still`}>
                <div className={view.radio}>
                  <VisitingCat label={texts.cat} className="lost-cat" />
                  <Image src="/radio/radio.webp" alt="" fill priority sizes="(max-aspect-ratio: 1/1) 92vw, 60vw" className={view.body} />
                  <span className={view.display}>
                    <Dial on mhz={mhz} name={found ? STATION.name : "404"} line={found ? names[found.page][0] : texts.noSignal} signal={found ? "live" : "tuning"} />
                  </span>
                  <span className={`${view.knob} ${view.volume}`} aria-hidden="true"><i /></span>
                  <button type="button" className={`${view.knob} ${view.tune} lost-knob`} onClick={tune} aria-label={texts.tune} data-tip={texts.tune} data-used={turns > 0}>
                    <i style={{ rotate: `${turns * 57}deg` }} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </DayNight>
      <div className="lost-text">
        <p className="lost-code">{NOWHERE.toFixed(1)} FM</p>
        <h1 className="font-principal">{texts.lostTitle}</h1>
        <p>{texts.lostText}</p>
        <p className="lost-ways" aria-live="polite">
          {found && found.page !== "home" && <Link href={pageOf(found.page)} className="btn btn-primary">{texts.go.replace("{page}", () => names[found.page][0])}</Link>}
          <Link href={pageOf("home")} className={found && found.page !== "home" ? "btn btn-outline" : "btn btn-primary"}>{texts.home}</Link>
        </p>
      </div>
    </section>
  );
}
