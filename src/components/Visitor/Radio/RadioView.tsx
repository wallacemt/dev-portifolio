"use client";
import { ArrowsInIcon, ArrowsOutIcon, PauseIcon, PlayIcon, XIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { DayNight } from "../Living/DayNight";
import { Rain } from "../Hero/Rain";
import type { SceneTexts } from "../Hero/scene-texts";
import { salvadorHour } from "../Hero/scene-time";
import { fullTrackUrl } from "./credit";
import { changeVolume, comeNear, retune, toggle, useRadio } from "./radio";
import { RadioDisplay } from "./RadioDisplay";
import { FREQUENCY, STATION } from "./station";
import styles from "./radio-view.module.css";

/** Sem mexer por este tempo, os botões somem: sobra o rádio na janela. */
const IDLE_MS = 5000;
/** Quantos pixels de arrasto levam o volume do zero ao máximo. */
const TURN_PX = 180;
/** Meia volta do botão, em graus, para cada lado. */
const REACH = 135;

const KEYS: Record<string, number> = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 };
const clamp = (value: number) => Math.min(1, Math.max(0, Math.round(value * 100) / 100));

/** Botão de volume: gira arrastando, com a roda ou com as setas. */
function VolumeKnob({ label }: { label: string }) {
  const { volume } = useRadio();
  const held = useRef<{ x: number; y: number; volume: number } | null>(null);
  const grab = (event: PointerEvent<HTMLElement>) => {
    if (event.button) return;
    held.current = { x: event.clientX, y: event.clientY, volume };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const turn = (event: PointerEvent) => {
    const from = held.current;
    if (from) changeVolume(clamp(from.volume + (event.clientX - from.x - (event.clientY - from.y)) / TURN_PX));
  };
  const release = () => {
    held.current = null;
  };
  const press = (event: KeyboardEvent) => {
    const by = KEYS[event.key];
    if (!by) return;
    event.preventDefault();
    changeVolume(clamp(volume + by));
  };
  const percent = Math.round(volume * 100);
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-tip={`${label}: ${percent}`}
      className={`${styles.knob} ${styles.volume}`}
      onPointerDown={grab}
      onPointerMove={turn}
      onPointerUp={release}
      onPointerCancel={release}
      onWheel={(event) => changeVolume(clamp(volume - Math.sign(event.deltaY) * 0.04))}
      onKeyDown={press}
    >
      <i style={{ rotate: `${(volume * 2 - 1) * REACH}deg` }} />
    </span>
  );
}

interface RadioViewProps {
  texts: Pick<SceneTexts, "live" | "tuning" | "offAir" | "volume" | "playMusic" | "pauseMusic" | "openFull" | "fullscreen" | "radioView" | "radioClose" | "retune">;
  /** Saindo: some devagar e avisa quando terminou. */
  leaving: boolean;
  onClosed: () => void;
}

/** O rádio de perto, no parapeito, com a orla desfocada atrás: para deixar tocando enquanto se faz outra coisa. */
export function RadioView({ texts, leaving, onClosed }: RadioViewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { on, signal, track } = useRadio();
  const [idle, setIdle] = useState(false);
  const [full, setFull] = useState(false);
  const [hour] = useState(() => salvadorHour());

  const awake = useCallback(() => {
    setIdle(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIdle(true), IDLE_MS);
  }, []);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    awake();
    const change = () => setFull(Boolean(document.fullscreenElement));
    // A página não rola por trás.
    const hold = (event: Event) => event.preventDefault();
    el?.addEventListener("wheel", hold, { passive: false });
    document.addEventListener("fullscreenchange", change);
    return () => {
      clearTimeout(timer.current);
      el?.removeEventListener("wheel", hold);
      document.removeEventListener("fullscreenchange", change);
      if (el?.open) el.close();
    };
  }, [awake]);

  useEffect(() => {
    if (!leaving) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    const done = setTimeout(onClosed, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 480);
    return () => clearTimeout(done);
  }, [leaving, onClosed]);

  // Ouvindo com o rádio aberto, a tela não apaga sozinha.
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let over = false;
    const ask = async () => {
      if (document.hidden) return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (over) void lock.release();
      } catch {
        // Bateria fraca ou navegador sem permissão: a tela segue a regra do aparelho.
      }
    };
    void ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, [on]);

  const playing = on && (signal === "live" || signal === "held") && track;
  const power = on ? texts.pauseMusic : texts.playMusic;
  const song = playing ? null : on ? (signal === "off" ? texts.offAir : `${texts.tuning}…`) : FREQUENCY;
  return (
    <dialog
      ref={dialog}
      className={`visitor ${styles.view}`}
      aria-label={`${STATION.name}, ${FREQUENCY}`}
      data-lenis-prevent=""
      data-idle={idle}
      data-leaving={leaving}
      data-on={on}
      data-signal={on ? signal : undefined}
      onCancel={(event) => {
        event.preventDefault();
        comeNear(false);
      }}
      onKeyDown={awake}
      onPointerMove={awake}
      onPointerDown={awake}
    >
      <DayNight hour={hour} place="shore">
        {({ night, raining }) => (
          <>
            {raining && <Rain />}
            <div className={styles.sill} style={{ "--night": night } as CSSProperties}>
              <div className={styles.still}>
                <div className={styles.radio}>
                  <Image src="/radio/radio.webp" alt="" fill priority sizes="(max-aspect-ratio: 1/1) 96vw, 100vh" className={styles.body} />
                  <span className={styles.display}><RadioDisplay texts={texts} /></span>
                  <VolumeKnob label={texts.volume} />
                  <button type="button" className={styles.keys} onClick={toggle} aria-pressed={on} aria-label={power} data-tip={power} />
                  <button type="button" className={`${styles.knob} ${styles.tune}`} onClick={retune} aria-label={texts.retune} data-tip={texts.retune}><i /></button>
                </div>
                <span className={styles.sleeve}><Image src={STATION.cover} alt="" fill sizes="30vh" /></span>
              </div>
            </div>
          </>
        )}
      </DayNight>
      <span className={styles.shade} aria-hidden="true" />
      <div className={styles.bar}>
        <span className={styles.cover}><Image src={STATION.cover} alt="" fill sizes="56px" /></span>
        <p aria-live="polite">
          <b>{STATION.name}</b>
          {playing ? (
            <a href={fullTrackUrl(track)} target="_blank" rel="noopener noreferrer" data-tip={texts.openFull}>
              {track.title}, {track.artist}
              <span className="sr-only">. {texts.openFull}</span>
            </a>
          ) : (
            <span>{song}</span>
          )}
        </p>
        <button type="button" className={styles.tool} onClick={toggle} aria-label={power} data-tip={power}>{on ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}</button>
        {"requestFullscreen" in HTMLElement.prototype && (
          <button
            type="button"
            className={styles.tool}
            aria-label={texts.fullscreen}
            data-tip={texts.fullscreen}
            aria-pressed={full}
            onClick={() => void (full ? document.exitFullscreen() : dialog.current?.requestFullscreen())?.catch(() => {})}
          >
            {full ? <ArrowsInIcon /> : <ArrowsOutIcon />}
          </button>
        )}
        <button type="button" className={styles.tool} aria-label={texts.radioClose} data-tip={texts.radioClose} onClick={() => comeNear(false)} autoFocus><XIcon /></button>
      </div>
    </dialog>
  );
}
