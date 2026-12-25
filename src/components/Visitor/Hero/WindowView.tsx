"use client";
import { ArrowsInIcon, ArrowsOutIcon, MinusIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { gaze, hush, useRadio } from "../Radio/radio";
import { farthest, offsetOf, REST, steer, viewSize, wander, type Aim } from "./look-around";
import { Rain } from "./Rain";
import type { SceneTexts } from "./scene-texts";
import { SoundButton } from "./SoundButton";
import styles from "./window-view.module.css";

/** Sem mexer por este tempo, os botões somem e a vista passeia sozinha. */
const IDLE_MS = 5000;
/** O quanto o ponteiro, sozinho, desvia o olhar. */
const GLANCE = 0.22;
const ZOOM_STEP = 0.22;
const KEYS: Record<string, Partial<Aim>> = {
  ArrowLeft: { x: -0.18 },
  ArrowRight: { x: 0.18 },
  ArrowUp: { y: -0.22 },
  ArrowDown: { y: 0.22 },
  "+": { zoom: 0.12 },
  "=": { zoom: 0.12 },
  "-": { zoom: -0.12 },
};
const farthestNow = () => farthest(innerWidth, innerHeight);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

interface WindowViewProps {
  texts: SceneTexts;
  clock: string;
  temperature: number | null;
  raining: boolean;
  /** Começou a sair: o quarto volta ao tamanho normal. */
  onLeave: () => void;
  onClose: () => void;
  /** A mesma paisagem, parada: espelhada dos dois lados, continua o horizonte quando a vista recua. */
  flank: ReactNode;
  /** A paisagem da hora, na proporção 3:2. */
  children: ReactNode;
}

/** A janela do quarto em tela cheia: arrastar ou setas para olhar em volta, roda, pinça ou botões para chegar perto e recuar; parada, vira descanso de tela. */
export function WindowView({ texts, clock, temperature, raining, onLeave, onClose, flank, children }: WindowViewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const aim = useRef<Aim>(REST);
  const glance = useRef({ x: 0, y: 0 });
  const touched = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  /** Distância escolhida pela pessoa: o passeio automático fica em volta dela. */
  const distance = useRef(1);
  const [idle, setIdle] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [full, setFull] = useState(false);
  const { on, sea } = useRadio();
  const heard = on || sea;

  const awake = useCallback(() => {
    touched.current = performance.now();
    setIdle(false);
  }, []);
  const zoom = useCallback((by: number) => {
    aim.current = steer(aim.current, { zoom: by }, farthestNow());
    distance.current = aim.current.zoom;
    awake();
  }, [awake]);
  const leave = useCallback(() => {
    gaze(false);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setLeaving(true);
    onLeave();
  }, [onLeave]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onClose, calm() ? 0 : 700);
    return () => clearTimeout(timer);
  }, [leaving, onClose]);

  // De perto, o mar (ou a chuva) toma o lugar da música.
  useEffect(() => {
    gaze(true);
    return () => gaze(false);
  }, []);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    // A página não rola por trás; a aproximação substitui a roda.
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      zoom(-event.deltaY * 0.0012);
    };
    const change = () => setFull(Boolean(document.fullscreenElement));
    el?.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("fullscreenchange", change);
    return () => {
      el?.removeEventListener("wheel", wheel);
      document.removeEventListener("fullscreenchange", change);
      if (el?.open) el.close();
    };
  }, [zoom]);

  // Câmera: segue o alvo com inércia, direto no estilo, sem renderizar de novo.
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const still = calm();
    touched.current = performance.now();
    let frame = 0;
    let seen: Aim = { ...REST, zoom: still ? 1 : 1.14 };
    let drift = 0;
    let last = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      const resting = !still && !drag.current && now - touched.current > IDLE_MS;
      if (resting) {
        setIdle(true);
        drift += seconds;
        aim.current = wander(drift, distance.current);
      }
      const goal = resting ? aim.current : steer(aim.current, glance.current, farthestNow());
      const pull = still ? 1 : 1 - Math.exp(-seconds * (resting ? 0.35 : drag.current ? 12 : 4));
      seen = { x: seen.x + (goal.x - seen.x) * pull, y: seen.y + (goal.y - seen.y) * pull, zoom: seen.zoom + (goal.zoom - seen.zoom) * pull };
      const size = viewSize(innerWidth, innerHeight);
      const at = offsetOf(seen, size, innerWidth, innerHeight);
      el.style.transform = `translate(-50%, -50%) translate3d(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px, 0) scale(${seen.zoom.toFixed(4)})`;
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const move = (event: PointerEvent) => {
    awake();
    if (fingers.current.has(event.pointerId)) {
      const spread = () => {
        const [a, b] = [...fingers.current.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      const before = fingers.current.size === 2 ? spread() : 0;
      fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      // Dois dedos: pinça, sem arrastar.
      if (before) return zoom((spread() / before - 1) * aim.current.zoom);
    }
    const from = drag.current;
    if (from?.id === event.pointerId) {
      const size = viewSize(innerWidth, innerHeight);
      const span = (full: number, view: number) => Math.max(40, (full * aim.current.zoom - view) / 2);
      aim.current = steer(aim.current, { x: (from.x - event.clientX) / span(size.w, innerWidth), y: (from.y - event.clientY) / span(size.h, innerHeight) }, farthestNow());
      drag.current = { ...from, x: event.clientX, y: event.clientY };
    } else if (event.pointerType === "mouse") {
      glance.current = { x: (event.clientX / innerWidth - 0.5) * 2 * GLANCE, y: (event.clientY / innerHeight - 0.5) * 2 * GLANCE };
    }
  };
  const grab = (event: PointerEvent) => {
    if (event.button || (event.target as Element).closest("button")) return;
    awake();
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drop = ({ pointerId }: PointerEvent) => {
    fingers.current.delete(pointerId);
    drag.current = null;
  };

  return (
    <dialog
      ref={dialog}
      className={`visitor ${styles.outlook}`}
      aria-label={texts.window}
      data-lenis-prevent=""
      data-idle={idle}
      data-leaving={leaving}
      onCancel={(event) => {
        event.preventDefault();
        leave();
      }}
      onKeyDown={(event) => {
        awake();
        const by = KEYS[event.key];
        if (!by) return;
        event.preventDefault();
        if (by.zoom) zoom(by.zoom);
        else aim.current = steer(aim.current, by, farthestNow());
      }}
      onPointerMove={move}
      onPointerDown={grab}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <div ref={scene} className={styles.scene}>
        <div className={styles.flank}>{flank}</div>
        <div className={styles.flank}>{flank}</div>
        {children}
      </div>
      {raining && <Rain />}
      <span className={styles.shade} aria-hidden="true" />

      <div className={styles.bar}>
        <SoundButton on={heard} label={heard ? texts.soundOff : texts.soundOn} onToggle={() => hush(heard)} />
        <p>
          <b>Salvador, {clock}</b>
          <span>{temperature !== null && `${temperature}°C, `}{texts[raining ? "raining" : "clear"]}</span>
        </p>
        <p className={styles.hint}>{texts.windowHint}</p>
        <button type="button" className={styles.tool} aria-label={texts.zoomOut} data-tip={texts.zoomOut} onClick={() => zoom(-ZOOM_STEP)}><MinusIcon /></button>
        <button type="button" className={styles.tool} aria-label={texts.zoomIn} data-tip={texts.zoomIn} onClick={() => zoom(ZOOM_STEP)}><PlusIcon /></button>
        {"requestFullscreen" in HTMLElement.prototype && (
          <button
            type="button"
            className={styles.tool}
            aria-label={texts.fullscreen}
            aria-pressed={full}
            onClick={() => void (full ? document.exitFullscreen() : dialog.current?.requestFullscreen())?.catch(() => {})}
          >
            {full ? <ArrowsInIcon /> : <ArrowsOutIcon />}
          </button>
        )}
        <button type="button" className={styles.tool} aria-label={texts.closeWindow} onClick={leave} autoFocus><XIcon /></button>
      </div>
    </dialog>
  );
}
