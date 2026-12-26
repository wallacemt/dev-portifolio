"use client";
import { HeadphonesIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { SceneTexts } from "../Hero/scene-texts";
import { type RadioState, useRadio } from "./radio";
import { BAND, dialAt, settle, STATION, sweep } from "./station";
import { shortCount } from "./tuner";
import "./radio-display.css";

/** Onde o ponteiro está: corre pela faixa enquanto procura e trava na estação. */
function useNeedle(on: boolean, signal: RadioState["signal"]) {
  const [mhz, setMhz] = useState(STATION.mhz);
  const at = useRef(STATION.mhz);
  const searching = on && signal === "tuning";
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || (!searching && at.current === STATION.mhz)) return;
    const from = at.current;
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const seconds = (now - start) / 1000;
      at.current = searching ? sweep(seconds) : settle(from, seconds);
      setMhz(at.current);
      if (searching || at.current !== STATION.mhz) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [searching]);
  return mhz;
}

const MARKS = Array.from({ length: (BAND.to - BAND.from) / 2 + 1 }, (_, i) => BAND.from + i * 2);

interface DialProps {
  mhz: number;
  name: string;
  line: string;
  on: boolean;
  signal?: RadioState["signal"];
  live?: string;
  listeners?: string;
  /** O letreiro corre. */
  rolls?: boolean;
}

/** O visor desenhado: frequência, ponteiro e letreiro. Tudo em `cqw`, para servir a rádios de qualquer tamanho. */
export function Dial({ mhz, name, line, on, signal, live, listeners, rolls }: DialProps) {
  return (
    <span className="dial" data-on={on} data-signal={on ? signal : undefined} aria-hidden="true">
      <span className="dial-top">
        <span className="dial-mhz">{mhz.toFixed(1)}<small>FM</small></span>
        <span className="dial-name">{name}</span>
        {live && <span className="dial-live"><span><i />{live}</span>{listeners && <span className="dial-audience"><HeadphonesIcon weight="fill" />{listeners}</span>}</span>}
      </span>
      <span className="dial-scale">
        {MARKS.map((mark) => <i key={mark} data-long={mark % 6 === 0 || undefined} style={{ left: `${dialAt(mark)}%` }} />)}
        <b style={{ left: `${Math.max(0, dialAt(mhz))}%` }} />
      </span>
      <span className="dial-song" data-rolls={rolls || undefined}>
        {/* Duas cópias: quando a primeira sai, a segunda já está no lugar dela. */}
        <span key={line}><span>{line}</span>{rolls && <span>{line}</span>}</span>
      </span>
    </span>
  );
}

/** O visor com o que está no ar agora. */
export function RadioDisplay({ texts }: { texts: Pick<SceneTexts, "live" | "tuning" | "offAir"> }) {
  const { on, signal, track, listeners } = useRadio();
  const mhz = useNeedle(on, signal);
  const playing = on && (signal === "live" || signal === "held") && track;
  const line = playing ? `${track.title} · ${track.artist}` : on ? (signal === "off" ? texts.offAir : `${texts.tuning}…`) : STATION.name;
  return <Dial mhz={mhz} name={STATION.name} line={line} on={on} signal={signal} live={texts.live} listeners={listeners ? shortCount(listeners, document.documentElement.lang) : undefined} rolls={Boolean(playing)} />;
}
