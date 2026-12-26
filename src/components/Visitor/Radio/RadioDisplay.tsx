"use client";
import { useEffect, useRef, useState } from "react";
import type { SceneTexts } from "../Hero/scene-texts";
import { type RadioState, useRadio } from "./radio";
import { BAND, dialAt, settle, STATION, sweep } from "./station";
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

/** O visor do rádio: frequência, ponteiro, música e o sinal de ao vivo. Tudo em `cqw`, para servir ao rádio do quarto e ao de perto. */
export function RadioDisplay({ texts }: { texts: Pick<SceneTexts, "live" | "tuning" | "offAir"> }) {
  const { on, signal, track } = useRadio();
  const mhz = useNeedle(on, signal);
  const playing = on && (signal === "live" || signal === "held") && track;
  const line = playing ? `${track.title} · ${track.artist}` : on ? (signal === "off" ? texts.offAir : `${texts.tuning}…`) : STATION.name;
  return (
    <span className="dial" data-on={on} data-signal={on ? signal : undefined} aria-hidden="true">
      <span className="dial-top">
        <span className="dial-mhz">{mhz.toFixed(1)}<small>FM</small></span>
        <span className="dial-name">{STATION.name}</span>
        <span className="dial-live"><i />{texts.live}</span>
      </span>
      <span className="dial-scale">
        {MARKS.map((mark) => <i key={mark} data-long={mark % 6 === 0 || undefined} style={{ left: `${dialAt(mark)}%` }} />)}
        <b style={{ left: `${dialAt(mhz)}%` }} />
      </span>
      <span className="dial-song" data-rolls={playing ? true : undefined}>
        {/* Duas cópias: quando a primeira sai, a segunda já está no lugar dela. */}
        <span key={line}><span>{line}</span>{playing && <span>{line}</span>}</span>
      </span>
    </span>
  );
}
