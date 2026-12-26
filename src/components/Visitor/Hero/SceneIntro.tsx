"use client";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { SceneTexts } from "./scene-texts";
import type { Overture } from "./use-overture";
import { raiseCurtain, type Curtain } from "./curtain-gl";
import { SoundButton } from "./SoundButton";
import styles from "./hero.module.css";

const SEEN_KEY = "hero:intro";
/** Tempo mínimo de cortina fechada e pausa em "Tudo pronto". Mais curtos em quem já viu nesta visita. */
const FIRST = { min: 3600, hold: 1500 };
const AGAIN = { min: 1500, hold: 700 };
/** Conexão muito lenta: abre mesmo sem tudo. O que faltar aparece borrado e ganha nitidez ao chegar. */
const MAX_MS = 6000;
const FLIGHT_MS = 1450;
const PANELS = [0, 1, 2, 3, 4];

interface SceneIntroProps {
  overture: Overture;
  name: string;
  texts: SceneTexts;
  /** Botão do rádio, onde o disco da abertura pousa. */
  target: RefObject<HTMLElement | null>;
  sound: boolean;
  onSound: () => void;
  /** Quarto acende. */
  onEnter: () => void;
  /** Cortina fora da tela. */
  onDone: () => void;
}

/** Leva um elemento até a posição de outro. */
function fly(from: Element, to: Element, delay: number, lift: number) {
  // Entrada ainda em curso falsearia o ponto de partida.
  for (const entrance of from.getAnimations()) if (Number.isFinite(entrance.effect?.getComputedTiming().endTime)) entrance.finish();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const x = b.left - a.left;
  const y = b.top - a.top;
  const size = `scale(${b.width / a.width}, ${b.height / a.height})`;
  from.animate(
    [
      { transform: "none" },
      { transform: `translate(${x * 0.4}px, ${y * 0.3 - lift}px) scale(1.04)`, offset: 0.42 },
      { transform: `translate(${x}px, ${y}px) ${size}` },
    ],
    { duration: FLIGHT_MS, delay, easing: "cubic-bezier(.62,0,.18,1)", fill: "forwards" },
  );
}

/**
 * Abertura: as quatro cordas se esticam com o que está carregando, vibram juntas
 * quando os músicos estão prontos, a cortina se recolhe dobra por dobra, o disco
 * voa até o rádio e o nome pousa no título do hero.
 * É só uma cortina: o conteúdo já está no HTML por baixo. Um clique ou Esc encerra.
 */
export function SceneIntro({ overture, name, texts, target, sound, onSound, onEnter, onDone }: SceneIntroProps) {
  const curtain = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloth = useRef<Curtain | null>(null);
  const [timing, setTiming] = useState<typeof FIRST | null>(null);
  const [waited, setWaited] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const gates = [overture.page, overture.room, overture.view, overture.cat];
  const ready = (waited && gates.every((gate) => gate === 1)) || timedOut;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onDone();
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Armazenamento bloqueado: vale a abertura completa.
    }
    const chosen = seen ? AGAIN : FIRST;
    setTiming(chosen);
    // Conta desde o pedido da página: a cortina já aparece no HTML, antes de este código chegar.
    const left = (ms: number, least: number) => Math.max(least, ms - performance.now());
    const minimum = setTimeout(() => setWaited(true), left(chosen.min, 500));
    const maximum = setTimeout(() => setTimedOut(true), left(MAX_MS, 1500));
    const skip = (event: KeyboardEvent) => event.key === "Escape" && onDone();
    addEventListener("keydown", skip);
    return () => {
      clearTimeout(minimum);
      clearTimeout(maximum);
      removeEventListener("keydown", skip);
    };
  }, [onDone]);

  // O pano com dobras e peso; sem WebGL, fica o de CSS.
  useEffect(() => {
    if (!canvas.current || !curtain.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = curtain.current;
    cloth.current = raiseCurtain(canvas.current, () => { el.dataset.cloth = "true"; });
    return () => cloth.current?.stop();
  }, []);

  // Com a cortina fechada, a página não rola por baixo.
  useEffect(() => {
    const el = curtain.current;
    if (!el) return;
    const hold = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
    };
  }, []);

  useEffect(() => {
    if (!ready || !timing) return;
    const timers = [
      setTimeout(() => {
        const el = curtain.current;
        const hero = el?.parentElement;
        if (!el || !hero) return onDone();
        el.dataset.open = "true";
        cloth.current?.open();
        // Página recarregada no meio da rolagem: não há onde pousar.
        if (scrollY < innerHeight / 3) {
          if (disc.current && target.current) fly(disc.current, target.current, 420, 60);
          const words = hero.querySelectorAll("h1 [data-word]");
          el.querySelectorAll("[data-word]").forEach((word, i) => words[i] && fly(word, words[i], 300 + i * 90, 14));
          hero.dataset.naming = "true";
        }
        timers.push(
          setTimeout(onEnter, 700),
          setTimeout(() => {
            delete hero.dataset.naming;
            onDone();
          }, 2500),
        );
      }, timing.hold),
    ];
    return () => timers.forEach(clearTimeout);
  }, [ready, timing, target, onEnter, onDone]);

  return (
    <div ref={curtain} className={styles.curtain} data-live={timing !== null} data-ready={ready} onClick={onDone}>
      <div aria-hidden="true">
        {[1, -1].map((side) => (
          <div key={side} className={styles.drapes} style={{ "--side": side } as CSSProperties}>
            {PANELS.map((i) => <span key={i} style={{ "--i": i } as CSSProperties} />)}
          </div>
        ))}
        <span className={styles.footlights} />
        <svg className={styles.valance} viewBox="0 0 1200 120" preserveAspectRatio="none">
          <defs>
            <linearGradient id="valance" x2="0.125" y2="0" spreadMethod="reflect">
              <stop stopColor="#1b0838" />
              <stop offset="0.55" stopColor="#47208a" />
              <stop offset="1" stopColor="#2a0e57" />
            </linearGradient>
          </defs>
          <path d="M0 0H1200V70Q1125 135 1050 70Q975 135 900 70Q825 135 750 70Q675 135 600 70Q525 135 450 70Q375 135 300 70Q225 135 150 70Q75 135 0 70Z" fill="url(#valance)" />
          <path d="M1200 70Q1125 135 1050 70Q975 135 900 70Q825 135 750 70Q675 135 600 70Q525 135 450 70Q375 135 300 70Q225 135 150 70Q75 135 0 70" fill="none" stroke="#ffb865" strokeOpacity=".75" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        <canvas ref={canvas} className={styles.cloth} />
      </div>
      <div className={styles.overture}>
        <span ref={disc} className={styles.disc} aria-hidden="true"><i /></span>
        <p className={`font-principal ${styles.signature}`} aria-hidden="true">
          {name.split(" ").map((word, i) => <span key={i}><b data-word style={{ "--i": i } as CSSProperties}>{word}</b></span>)}
        </p>
        <svg className={styles.cords} viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">
          {gates.map((gate, i) => (
            <path key={i} d={`M0 ${6 + i * 12} Q150 ${6 + i * 12} 300 ${6 + i * 12}`} pathLength={1} style={{ "--i": i, "--gate": ready ? 1 : 0.06 + gate * 0.94 } as CSSProperties} />
          ))}
        </svg>
        <p className={styles.cue} role="status">
          <span aria-hidden={ready}>{texts.loading}</span>
          <span aria-hidden={!ready}>{texts.ready}</span>
        </p>
        <div className={styles.overtureSound} onClick={(event) => event.stopPropagation()}>
          <SoundButton on={sound} label={sound ? texts.soundOff : texts.soundOn} onToggle={onSound} />
        </div>
      </div>
    </div>
  );
}
