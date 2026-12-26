"use client";
import Image from "@/components/Visitor/Photo";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { bowNote, isSoundOn, pluckNote } from "../Hero/scene-audio";

export interface PortraitPhoto {
  src: string;
  alt: string;
}

/** A foto com as cordas que tocam: as medidas só valem nela. */
const VIOLIN = "/landing/retrato-violino.jpg";
/** As duas cordas que aparecem na foto do violino, medidas sobre ela (0 a 100): topo, base e a nota de cada uma. */
const STRINGS = [
  { from: 3.4, to: 3.1, note: 293.66 },
  { from: 7.9, to: 9.2, note: 440 },
];

/** Quanto tempo cada foto fica. */
const HOLD_MS = 6500;

interface PortraitProps {
  photos: PortraitPhoto[];
  stringsTip: string;
  photoLabel: string;
  pauseLabel: string;
  playLabel: string;
}

/** Retrato de altura cheia: a luz segue o ponteiro e as cordas do violino da foto tocam de verdade. As fotos passam sozinhas e param enquanto alguém está nelas. */
export function Portrait({ photos, stringsTip, photoLabel, pauseLabel, playLabel }: PortraitProps) {
  const [shown, setShown] = useState(0);
  /** A foto que acabou de sair continua por baixo até a nova aparecer. */
  const [before, setBefore] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const running = auto && !held && visible;
  const root = useRef<HTMLDivElement>(null);
  const show = (index: number) => {
    if (index === shown) return;
    setBefore(shown);
    setShown(index);
  };

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!running || photos.length < 2) return;
    const timer = setTimeout(() => {
      setBefore(shown);
      setShown((shown + 1) % photos.length);
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, shown, photos.length]);

  const figure = useRef<HTMLDivElement>(null);
  const strings = useRef<(SVGPathElement | null)[]>([]);

  const light = (event: PointerEvent<HTMLDivElement>) => {
    const box = figure.current?.getBoundingClientRect();
    if (!box || event.pointerType !== "mouse") return;
    figure.current?.style.setProperty("--lx", `${((event.clientX - box.left) / box.width) * 100}%`);
    figure.current?.style.setProperty("--ly", `${((event.clientY - box.top) / box.height) * 100}%`);
  };

  const pluckString = (index: number) => {
    pluckNote(STRINGS[index].note, 0.24);
    navigator.vibrate?.(18);
    const path = strings.current[index];
    if (!path || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { from, to } = STRINGS[index];
    const start = performance.now();
    const draw = (now: number) => {
      const t = Math.max(0, now - start) / 1000;
      const bend = 2.6 * Math.exp(-t * 3) * Math.cos(t * 2 * Math.PI * 12);
      path.setAttribute("d", `M${from} 0Q${(from + to) / 2 + bend} 50 ${to} 100`);
      path.style.opacity = String(Math.exp(-t * 2.4));
      if (t < 1.8) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };

  return (
    <div
      ref={root}
      className="sitter"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="sitter-frame" onPointerMove={light}>
      <div ref={figure} className="sitter-photo">
        {photos.map(({ src, alt }, index) => {
          // Só a foto em cena, a que sai e a próxima são baixadas.
          if (index !== shown && index !== before && !(visible && index === (shown + 1) % photos.length)) return null;
          const state = index === shown ? "in" : index === before ? "out" : "next";
          return <Image key={src} src={src} alt={index === shown ? alt : ""} fill sizes="(min-aspect-ratio: 1/1) 80vh, 100vw" quality={88} data-state={state} data-way={index % 3} />;
        })}
        <span className="sitter-light" aria-hidden="true" />
        {photos[shown].src === VIOLIN && (
          <>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {STRINGS.map(({ from, to }, index) => (
                <path key={from} ref={(el) => { strings.current[index] = el; }} d={`M${from} 0L${to} 100`} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {STRINGS.map(({ note }, index) => (
              <button
                key={note}
                type="button"
                className="sitter-string"
                style={{ left: `${index ? 6 : 0}%`, width: "6%" }}
                aria-label={`${stringsTip} ${index + 1}`}
                data-tip={stringsTip}
                onClick={() => pluckString(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && isSoundOn() && pluckString(index)}
              />
            ))}
          </>
        )}
      </div>
      </div>
      {photos.length > 1 && <div className="contact-sheet act" data-running={running} style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}>
        {photos.map(({ src, alt }, index) => (
          <button
            key={src}
            type="button"
            aria-label={`${photoLabel} ${index + 1}: ${alt}`}
            aria-pressed={index === shown}
            onClick={() => {
              if (index !== shown && isSoundOn()) bowNote();
              show(index);
            }}
          >
            <Image src={src} alt="" fill sizes="64px" />
          </button>
        ))}
        <button type="button" className="contact-pause" aria-label={auto ? pauseLabel : playLabel} data-tip={auto ? pauseLabel : playLabel} onClick={() => setAuto(!auto)}>
          {auto ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
        </button>
      </div>}
    </div>
  );
}
