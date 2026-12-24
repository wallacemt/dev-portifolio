"use client";
import { ArrowUpRightIcon, PauseIcon, PlayIcon, QueueIcon, SkipForwardIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { SceneTexts } from "../Hero/scene-texts";
import { SoundButton } from "../Hero/SoundButton";
import { fullTrackUrl } from "./queue";
import { choose, next, resume, toggle, useRadio } from "./radio";
import "./radio.css";

/** Quanto tempo o cartão fica aberto quando a faixa muda. */
const SHOW_MS = 6500;
const external = { target: "_blank", rel: "noopener noreferrer" };

type Texts = Pick<SceneTexts, "soundOn" | "soundOff" | "nextTrack" | "closePlayer" | "playMusic" | "pauseMusic" | "playedTracks" | "openFull">;

/** O disco no canto da tela, em todas as páginas. O cartão com a faixa aparece por alguns segundos e volta com o mouse ou o teclado. */
export function RadioPlayer({ texts }: { texts: Texts }) {
  const { on, track, played } = useRadio();
  const root = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  /** Quem fecha não quer o cartão abrindo sozinho de novo. */
  const [quiet, setQuiet] = useState(false);
  /** Fechado agora: só o mouse saindo e voltando reabre. */
  const [held, setHeld] = useState(false);
  const [list, setList] = useState(false);

  useEffect(() => resume(), []);
  useEffect(() => {
    if (!track || quiet) return setShown(false);
    setShown(true);
    const timer = setTimeout(() => setShown(false), SHOW_MS);
    return () => clearTimeout(timer);
  }, [on, track, quiet]);
  useEffect(() => {
    if (!list) return;
    const away = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !root.current?.contains(event.target as Node)) setList(false);
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", away);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", away);
    };
  }, [list]);

  const label = on ? texts.pauseMusic : texts.playMusic;
  return (
    <aside ref={root} className="radio" data-on={on} data-shown={shown || list} data-held={held || undefined} onPointerLeave={() => setHeld(false)}>
      <SoundButton on={on} label={on ? texts.soundOff : texts.soundOn} onToggle={toggle} />
      {track && (
        <div className="radio-card">
          <p aria-live="polite">
            <a href={fullTrackUrl(track)} {...external} data-tip={texts.openFull}>
              <b>{track.title}</b><span>{track.artist}</span>
              <span className="sr-only">{texts.openFull}</span>
            </a>
          </p>
          <button type="button" onClick={toggle} aria-label={label} data-tip={label}>{on ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}</button>
          <button type="button" onClick={next} disabled={!on} aria-label={texts.nextTrack} data-tip={texts.nextTrack}><SkipForwardIcon weight="fill" /></button>
          <button type="button" onClick={() => setList(!list)} aria-expanded={list} aria-controls="radio-played" aria-label={texts.playedTracks} data-tip={texts.playedTracks}><QueueIcon weight="bold" /></button>
          <button type="button" onClick={() => { setQuiet(true); setHeld(true); setShown(false); setList(false); }} aria-label={texts.closePlayer} data-tip={texts.closePlayer}><XIcon weight="bold" /></button>
          {list && (
            <div id="radio-played" className="radio-played" data-lenis-prevent="">
              <p>{texts.playedTracks}</p>
              <ul>
                {played.map((item) => (
                  <li key={item.src} data-current={item === track || undefined}>
                    <button type="button" aria-current={item === track || undefined} onClick={() => (item === track ? toggle() : choose(item))}>
                      {item === track && on ? <PauseIcon weight="fill" aria-hidden="true" /> : <PlayIcon weight="fill" aria-hidden="true" />}
                      <span><b>{item.title}</b><span>{item.artist}</span></span>
                    </button>
                    <a href={fullTrackUrl(item)} {...external} aria-label={`${texts.openFull}: ${item.title}`} data-tip={texts.openFull}><ArrowUpRightIcon weight="bold" /></a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
