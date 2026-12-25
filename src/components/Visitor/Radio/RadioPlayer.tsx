"use client";
import { ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon, PauseIcon, PlayIcon, SlidersHorizontalIcon, SpeakerHighIcon, SpeakerXIcon, VinylRecordIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { SceneTexts } from "../Hero/scene-texts";
import { SoundButton } from "../Hero/SoundButton";
import { fullTrackUrl } from "./credit";
import { changeVolume, restoreVolume, resume, toggle, useRadio } from "./radio";
import { useDock } from "./use-dock";
import "./radio.css";

/** Quanto tempo o cartão fica aberto quando a faixa muda. */
const SHOW_MS = 6500;
const external = { target: "_blank", rel: "noopener noreferrer" };

type Texts = Pick<SceneTexts, "soundOn" | "soundOff" | "live" | "tuning" | "offAir" | "liveHint" | "closePlayer" | "showPlayer" | "playerOptions" | "volume" | "movePlayer" | "playMusic" | "pauseMusic" | "playedTracks" | "openFull">;

/** O disco que acompanha a pessoa em todas as páginas: arrasta para qualquer lado e se esconde em uma aba. O cartão com o que está no ar aparece por alguns segundos e volta com o mouse, o toque ou o teclado. */
export function RadioPlayer({ texts }: { texts: Texts }) {
  const { on, signal, track, played, volume } = useRadio();
  const root = useRef<HTMLElement>(null);
  const { dock, handlers, opensDown, hide, show } = useDock(root);
  const [shown, setShown] = useState(false);
  const [list, setList] = useState(false);

  useEffect(() => {
    restoreVolume();
    return resume();
  }, []);
  useEffect(() => {
    if (!on) return setShown(false);
    setShown(true);
    const timer = setTimeout(() => setShown(false), SHOW_MS);
    return () => clearTimeout(timer);
  }, [on, signal, track]);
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

  if (!dock) return null;
  const label = on ? texts.pauseMusic : texts.playMusic;
  const playing = on && (signal === "live" || signal === "held") && track;
  const place = { ref: root, className: "radio", "data-side": dock.side, "data-on": on, style: { "--y": dock.y } as CSSProperties };
  if (dock.hidden) {
    return (
      <aside {...place} data-hidden="">
        <button type="button" className="radio-tab" onClick={show} aria-label={texts.showPlayer} data-tip={texts.showPlayer}>
          <VinylRecordIcon weight="fill" aria-hidden="true" />
          {dock.side === "left" ? <CaretRightIcon weight="bold" aria-hidden="true" /> : <CaretLeftIcon weight="bold" aria-hidden="true" />}
        </button>
      </aside>
    );
  }
  return (
    <aside {...place} data-shown={shown || list} data-down={opensDown || undefined}>
      <div className="radio-disc" {...handlers}>
        <SoundButton on={on} label={on ? texts.soundOff : texts.soundOn} tip={`${on ? texts.soundOff : texts.soundOn} · ${texts.movePlayer}`} onToggle={toggle} />
      </div>
      <div className="radio-card">
        {on && (
          <>
            {playing && signal === "live" && <span className="radio-live" data-tip={texts.liveHint}><i aria-hidden="true" />{texts.live}</span>}
            <p aria-live="polite">
              {playing ? (
                <a href={fullTrackUrl(track)} {...external} data-tip={texts.openFull}>
                  <b>{track.title}</b><span>{track.artist}</span>
                  <span className="sr-only">{texts.openFull}</span>
                </a>
              ) : (
                <span>{signal === "off" ? texts.offAir : `${texts.tuning}…`}</span>
              )}
            </p>
          </>
        )}
        <button type="button" onClick={toggle} aria-label={label} data-tip={label}>{on ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}</button>
        <button type="button" onClick={() => setList(!list)} aria-expanded={list} aria-controls="radio-panel" aria-label={texts.playerOptions} data-tip={texts.playerOptions}><SlidersHorizontalIcon weight="bold" /></button>
        <button type="button" onClick={() => { setList(false); hide(); }} aria-label={texts.closePlayer} data-tip={texts.closePlayer}><XIcon weight="bold" /></button>
        {list && (
          <div id="radio-panel" className="radio-played" data-lenis-prevent="">
            <label className="radio-volume">
              <span>{texts.volume}</span>
              <span>
                {volume ? <SpeakerHighIcon weight="fill" aria-hidden="true" /> : <SpeakerXIcon weight="fill" aria-hidden="true" />}
                <input type="range" min={0} max={100} step={5} value={Math.round(volume * 100)} onChange={(event) => changeVolume(Number(event.target.value) / 100)} style={{ "--fill": `${volume * 100}%` } as CSSProperties} />
                <output>{Math.round(volume * 100)}</output>
              </span>
            </label>
            {played.length > 0 && (
              <>
                <p>{texts.playedTracks}</p>
                <ul>
                  {played.map((item, i) => (
                    <li key={`${item.id}-${i}`}>
                      <a href={fullTrackUrl(item)} {...external} data-tip={texts.openFull}>
                        <span><b>{item.title}</b><span>{item.artist}</span></span>
                        <ArrowUpRightIcon weight="bold" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
