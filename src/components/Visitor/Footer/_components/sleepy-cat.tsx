"use client";
import { useEffect, useRef, useState } from "react";
import { isSoundOn, meow, purr } from "../../Hero/scene-audio";

/** Casas da folha `gato-na-cama` (4 por 2). */
const ASLEEP = 0;
const BREATH = 1;
const EAR = 2;
const PEEK = 3;
const AWAKE = 4;
const YAWN = 5;
const STRETCH = 6;
const HAPPY = 7;

type Step = [pose: number, ms: number];
/** Um carinho: espia, sorri e volta a dormir. */
const PETTED: Step[] = [[PEEK, 350], [HAPPY, 2600], [PEEK, 700], [ASLEEP, 0]];
/** Na terceira vez seguida ele acorda, se espreguiça e deita de novo. */
const WOKEN: Step[] = [[AWAKE, 900], [YAWN, 1100], [STRETCH, 1300], [HAPPY, 1500], [PEEK, 700], [ASLEEP, 0]];

/** Olavo, o gato do quarto, no fim do dia. */
export function SleepyCat({ label }: { label: string }) {
  const [pose, setPose] = useState(ASLEEP);
  const [hearts, setHearts] = useState(0);
  const root = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const busy = useRef(false);
  const pets = useRef(0);

  // Respira enquanto está na tela ou perto dela; às vezes mexe a orelha.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let breathing: ReturnType<typeof setInterval> | undefined;
    let count = 0;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(breathing);
      if (!entry.isIntersecting) return;
      el.dataset.near = "true";
      if (still) return;
      breathing = setInterval(() => {
        if (busy.current) return;
        count++;
        setPose(count % 9 === 0 ? EAR : count % 2 ? BREATH : ASLEEP);
      }, 1500);
    }, { rootMargin: "50% 0px" });
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearInterval(breathing);
      clearTimeout(timer.current);
    };
  }, []);

  const play = ([[next, ms], ...rest]: Step[]) => {
    setPose(next);
    clearTimeout(timer.current);
    if (rest.length) timer.current = setTimeout(() => play(rest), ms);
    else busy.current = false;
  };
  const pet = () => {
    pets.current++;
    busy.current = true;
    setHearts((value) => value + 1);
    navigator.vibrate?.([18, 40, 18, 40, 18]);
    const wake = pets.current % 3 === 0;
    if (isSoundOn()) (wake ? meow : purr)();
    play(wake ? WOKEN : PETTED);
  };
  const peek = () => {
    if (!busy.current) setPose(PEEK);
  };
  return (
    <button ref={root} type="button" className="bed" aria-label={label} data-tip={label} onClick={pet} onPointerEnter={peek} data-awake={pose >= AWAKE}>
      <span className="bed-cat" style={{ backgroundPosition: `${((pose % 4) / 3) * 100}% ${pose > 3 ? 100 : 0}%` }} />
      <span className="bed-dreams" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
      {hearts > 0 && (
        <svg key={hearts} viewBox="0 0 24 22" className="bed-heart" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 11 2.5C23 11 19 15 12 21Z" /></svg>
      )}
    </button>
  );
}
