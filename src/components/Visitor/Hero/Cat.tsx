"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSettled } from "@/hooks/use-settled";
import { useRadio } from "../Radio/radio";
import { CAT_MOODS, CAT_SHEETS, catMoodOf, catReaction, type CatMood, type CatSheet } from "./cat-moods";
import { CAT, place } from "./scene.config";
import { meow, purr } from "./scene-audio";
import { salvadorHour } from "./scene-time";
import styles from "./hero.module.css";

/** Depois de acordado por alguém, quanto tempo ele fica sentado antes de voltar à rotina. */
const AWAKE_MS = 25_000;
const ROOM_SHEETS: CatSheet[] = ["costas", "sentado", "deitado"];

interface CatProps {
  /** O que ele faz quando ninguém mexe. */
  routine: CatMood;
  label: string;
  sound: boolean;
  /** Folhas que ele usa aqui; as outras não são baixadas. */
  sheets?: CatSheet[];
  /** Onde ele fica e com que tamanho, para cada folha. */
  spot: (sheet: CatSheet) => CSSProperties;
  className?: string;
}

/** No parapeito do hero, a rotina segue a hora de Salvador. */
const sill = (sheet: CatSheet) => {
  const { w, h } = CAT_SHEETS[sheet];
  return place({ x: CAT.x - w / 2, y: CAT.floor - h, w, h });
};
export const WindowCat = ({ hour, ...cat }: { hour: number; label: string; sound: boolean }) => <Cat routine={catMoodOf(hour)} spot={sill} {...cat} />;

/** No mesmo parapeito, quando o quarto aparece em outra página. */
export function RoomCat({ hour, label }: { hour: number; label: string }) {
  const { on } = useRadio();
  return <Cat routine={catMoodOf(hour)} spot={sill} label={label} sound={on} className={styles.visiting} />;
}

/** O mesmo gato em outros lugares do site: `--cat` é a largura dele deitado; `left` e `bottom` marcam onde ele se apoia. */
export function VisitingCat({ label, className, always }: { label: string; className: string; always?: CatMood }) {
  const { on } = useRadio();
  const [routine, setRoutine] = useState<CatMood>(always ?? "atento");
  useEffect(() => {
    if (!always) setRoutine(catMoodOf(salvadorHour()));
  }, [always]);
  const spot = (sheet: CatSheet): CSSProperties => {
    const { w, h } = CAT_SHEETS[sheet];
    return { width: `calc(var(--cat) * ${w / CAT_SHEETS.deitado.w})`, aspectRatio: `${w} / ${h}`, translate: "-50% 0" };
  };
  return <Cat routine={routine} label={label} sound={on} spot={spot} className={`${styles.visiting} ${className}`} sheets={always ? [CAT_MOODS[always].sheet, "sentado"] : ROOM_SHEETS} />;
}

export function Cat({ routine, label, sound, spot, sheets = ROOM_SHEETS, className = "" }: CatProps) {
  const [awake, setAwake] = useState(false);
  const rest = awake ? "atento" : routine;
  const [reaction, setReaction] = useState<CatMood | null>(null);
  const [step, setStep] = useState(0);
  const [pets, setPets] = useState(0);
  const settled = useSettled();
  const mood = reaction ?? rest;
  const { sheet, steps, next } = CAT_MOODS[mood];
  const current = steps[Math.min(step, steps.length - 1)];

  const react = (to: CatMood) => {
    setStep(0);
    setReaction(to);
  };

  useEffect(() => setStep(0), [mood]);

  useEffect(() => {
    // Sem movimento, a pose fica parada; a resposta ao clique ainda acontece.
    const still = !next && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const timer = setTimeout(() => {
      if (step + 1 < steps.length) return setStep(step + 1);
      setStep(0);
      if (!next) return;
      if (next === "atento") setAwake(true);
      setReaction(next === "rest" || next === "atento" || next === rest ? null : next);
    }, current[1]);
    return () => clearTimeout(timer);
  }, [step, steps, next, current, rest]);

  useEffect(() => {
    if (!awake) return;
    const timer = setTimeout(() => setAwake(false), AWAKE_MS);
    return () => clearTimeout(timer);
  }, [awake]);

  // Ao ligar o rádio, ele presta atenção.
  const heard = useRef(sound);
  useEffect(() => {
    if (sound && !heard.current) react(CAT_MOODS[rest].sheet === "deitado" ? "espia" : "curioso");
    heard.current = sound;
  }, [sound, rest]);

  const pet = () => {
    const to = catReaction(mood);
    if (to === mood) return;
    react(to);
    if (to === "carinho") {
      purr();
      setPets((value) => value + 1);
    } else if (to === "mia" || to === "acorda") meow(to === "acorda" ? 0.7 : 1);
  };

  const notice = () => {
    if (reaction) return;
    if (mood === "atento") react("curioso");
    if (mood === "dorme") react("ouve");
  };

  return (
    <button
      type="button"
      className={`${styles.cat} ${className}`}
      data-mood={mood}
      aria-label={label}
      data-tip={label}
      style={spot(sheet)}
      onClick={pet}
      onPointerEnter={(event) => event.pointerType === "mouse" && notice()}
    >
      {sheets.map((name) => {
        const { src, frames } = CAT_SHEETS[name];
        const shown = name === sheet;
        // As poses fora de cena esperam a página carregar.
        if (!shown && !settled) return null;
        // Fora de cena, a folha espera no quadro em que a próxima ação começa.
        const frame = shown ? Math.min(current[0], frames - 1) : 0;
        return (
          <span
            key={name}
            className={styles.catSheet}
            data-visible={shown}
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: `${frames * 100}% 100%`,
              backgroundPosition: `${frames > 1 ? (frame / (frames - 1)) * 100 : 0}% 0`,
            }}
          />
        );
      })}
      {pets > 0 && (
        <span key={pets} className={styles.purr} aria-hidden="true">
          {["♪", "♥", "♪"].map((sign, i) => <i key={i} style={{ "--i": i } as CSSProperties}>{sign}</i>)}
        </span>
      )}
    </button>
  );
}
