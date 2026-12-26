"use client";
import { useEffect, useRef, useState } from "react";
import { STATION, sweep } from "../Radio/station";
import { NOWHERE } from "./frequencies";

const HUNT_S = 2.6;
const REST_S = 6;
const TURN_S = 0.6;

/** O ponteiro do 404: procura, não acha nada e volta para fora da faixa. Com `target`, vai até a estação escolhida. */
export function useSeek(target: number | null) {
  const [mhz, setMhz] = useState(NOWHERE);
  const at = useRef(NOWHERE);
  useEffect(() => {
    const show = (value: number) => {
      at.current = value;
      setMhz(value);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return show(target ?? NOWHERE);
    const from = at.current;
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const seconds = (now - start) / 1000;
      if (target !== null) {
        const left = (1 - Math.min(1, seconds / TURN_S)) ** 3;
        show(target + (from - target) * left);
        if (left) frame = requestAnimationFrame(draw);
        return;
      }
      frame = requestAnimationFrame(draw);
      const turn = seconds % (HUNT_S + REST_S);
      if (turn < HUNT_S) show(sweep(turn));
      else if (at.current !== NOWHERE) show(Math.max(NOWHERE, NOWHERE + (STATION.mhz - NOWHERE) * (1 - (turn - HUNT_S) / TURN_S)));
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return mhz;
}
