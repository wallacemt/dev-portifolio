"use client";
import { ArrowsInIcon, ArrowSquareOutIcon, ArrowsOutIcon, LampIcon, PauseIcon, PlayIcon, SpeakerHighIcon, SpeakerXIcon, XIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { useHour } from "@/hooks/use-hour";
import { useModal } from "@/hooks/use-modal";
import { DayNight } from "../Living/DayNight";
import { Rain } from "../Hero/Rain";
import { lampClick } from "../Hero/scene-audio";
import type { SceneTexts } from "../Hero/scene-texts";
import { nightAmount, salvadorHour } from "../Hero/scene-time";
import { Audience } from "./Audience";
import { fullTrackUrl } from "./credit";
import { changeVolume, chooseVoice, retune, toggle, useRadio } from "./radio";
import { Flag } from "../Header/_components/flag";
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

/** O volume na barra: o ícone abre o controle, porque o botão pintado é pequeno demais para o dedo e não se anuncia. */
function VolumeButton({ label }: { label: string }) {
  const { volume } = useRadio();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);
  const percent = Math.round(volume * 100);
  const Icon = volume ? SpeakerHighIcon : SpeakerXIcon;
  return (
    <div
      ref={root}
      className={styles.volumeBox}
      onKeyDown={(event) => {
        // Esc fecha só o volume, não o rádio.
        if (!open || event.key !== "Escape") return;
        event.preventDefault();
        setOpen(false);
      }}
    >
      <button type="button" className={styles.tool} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={label} data-tip={open ? undefined : label}>
        <Icon />
      </button>
      {open && (
        <label className={`radio-volume ${styles.loud}`}>
          <span className="sr-only">{label}</span>
          <span>
            <input type="range" min={0} max={100} step={5} value={percent} onChange={(event) => changeVolume(Number(event.target.value) / 100)} style={{ "--fill": `${percent}%` } as CSSProperties} />
            <output>{percent}</output>
          </span>
        </label>
      )}
    </div>
  );
}

/** O locutor tem duas vozes: a bandeira mostra qual está no ar e um toque troca. */
function VoiceButton() {
  const { voice } = useRadio();
  const label = voice === "pt" ? "Byte: Português" : "Byte: English";
  return (
    <button type="button" className={styles.tool} onClick={() => chooseVoice(voice === "pt" ? "en" : "pt")} aria-label={label} data-tip={label}>
      <Flag code={voice} />
    </button>
  );
}

interface RadioViewProps {
  texts: Pick<SceneTexts, "live" | "tuning" | "offAir" | "listening" | "volume" | "playMusic" | "pauseMusic" | "openFull" | "fullscreen" | "radioView" | "radioClose" | "retune" | "lamp">;
  /** Saindo: some devagar e avisa quando terminou. */
  leaving: boolean;
  onLeave: () => void;
  onClosed: () => void;
  /** Página própria: já vem aberta do servidor, com a hora de lá, e convida a ligar o rádio. */
  direct?: { hour: number; invite: string };
  /** No app da rádio não há para onde fechar: no lugar do X, um link que abre o portfólio em outra aba. */
  portfolio?: string;
}

/** O rádio de perto, no parapeito, com a orla desfocada atrás: para deixar tocando enquanto se faz outra coisa. */
export function RadioView({ texts, leaving, onLeave, onClosed, direct, portfolio }: RadioViewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { on, signal, track, talking, listeners } = useRadio();
  const [idle, setIdle] = useState(false);
  const { able, full, flip } = useFullscreen(dialog);
  const [hour] = useState(() => direct?.hour ?? salvadorHour());
  const [lamp, setLamp] = useState(true);
  /** Só à noite há luz de quarto para acender ou apagar. */
  const evening = nightAmount(useHour(hour)) > 0.5;
  const flick = () => {
    lampClick(!lamp);
    setLamp(!lamp);
  };

  const awake = useCallback(() => {
    setIdle(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIdle(true), IDLE_MS);
  }, []);

  useModal(dialog);
  useEffect(() => {
    const el = dialog.current;
    awake();
    // A página não rola por trás.
    const hold = (event: Event) => event.preventDefault();
    el?.addEventListener("wheel", hold, { passive: false });
    return () => {
      clearTimeout(timer.current);
      el?.removeEventListener("wheel", hold);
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
  const song = playing ? `${playing.title}, ${playing.artist}` : on ? (signal === "off" ? texts.offAir : `${texts.tuning}…`) : (direct?.invite ?? FREQUENCY);
  return (
    <dialog
      ref={dialog}
      open={Boolean(direct)}
      className={`visitor ${styles.view}`}
      aria-label={`${STATION.name}, ${FREQUENCY}`}
      data-lenis-prevent=""
      data-idle={idle}
      data-leaving={leaving}
      data-on={on}
      data-signal={on ? signal : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!portfolio) onLeave();
      }}
      onKeyDown={awake}
      onPointerMove={awake}
      onPointerDown={awake}
    >
      <DayNight hour={hour} place="shore">
        {({ night, raining }) => (
          <>
            {raining && <Rain />}
            {/* À noite, as bordas escurecem para o olhar cair no rádio. */}
            <div className={styles.vignette} style={{ opacity: night }} aria-hidden="true" />
            <div className={styles.sill} style={{ "--night": night } as CSSProperties}>
              <div className={styles.still} data-lamp={evening ? (lamp ? "on" : "off") : undefined}>
                {/* A poça da luz que vem do quarto, no parapeito. */}
                <i className={styles.pool} aria-hidden="true" />
                <div className={styles.radio}>
                  {/* A capa em um porta-retrato, apoiado em cima do rádio. */}
                  <span className={styles.portrait}><span><Image src={STATION.cover} alt="" fill sizes="20vh" /></span></span>
                  <Image src="/radio/radio.webp" alt="" fill priority sizes="(max-aspect-ratio: 1/1) 96vw, 100vh" className={styles.body} />
                  <i className={styles.warm} aria-hidden="true" />
                  <span className={styles.display}><RadioDisplay texts={texts} /></span>
                  <VolumeKnob label={texts.volume} />
                  <button type="button" className={styles.keys} onClick={toggle} aria-pressed={on} aria-label={power} data-tip={power} />
                  <button type="button" className={`${styles.knob} ${styles.tune}`} onClick={retune} aria-label={texts.retune} data-tip={texts.retune}><i /></button>
                </div>
              </div>
            </div>
          </>
        )}
      </DayNight>
      <span className={styles.shade} aria-hidden="true" />
      <div className={styles.bar}>
        <p aria-live="polite">
          <b>{STATION.name}</b>
          {playing && !talking ? (
            <a href={fullTrackUrl(track)} target="_blank" rel="noopener noreferrer" data-tip={texts.openFull}>
              {track.title}, {track.artist}
              <span className="sr-only">. {texts.openFull}</span>
            </a>
          ) : (
            <span>{song}</span>
          )}
        </p>
        {playing && listeners && <Audience count={listeners} text={texts.listening} className={styles.audience} />}
        <button type="button" className={styles.tool} onClick={toggle} aria-label={power} data-tip={power}>{on ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}</button>
        <VolumeButton label={texts.volume} />
        <VoiceButton />
        {evening && (
          <button type="button" className={styles.tool} onClick={flick} aria-pressed={lamp} aria-label={texts.lamp} data-tip={texts.lamp}>
            <LampIcon weight={lamp ? "fill" : "regular"} />
          </button>
        )}
        {able && (
          <button
            type="button"
            className={styles.tool}
            aria-label={texts.fullscreen}
            data-tip={texts.fullscreen}
            aria-pressed={full}
            onClick={flip}
          >
            {full ? <ArrowsInIcon /> : <ArrowsOutIcon />}
          </button>
        )}
        {portfolio ? (
          <a className={styles.tool} href={portfolio} target="_blank" rel="noopener" aria-label="wallacedev.com.br" data-tip="wallacedev.com.br"><ArrowSquareOutIcon /></a>
        ) : (
          <button type="button" className={styles.tool} aria-label={texts.radioClose} data-tip={texts.radioClose} onClick={onLeave} autoFocus><XIcon /></button>
        )}
      </div>
    </dialog>
  );
}
