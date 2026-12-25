"use client";
import { useEffect, useState } from "react";
import { salvadorHour } from "@/components/Visitor/Hero/scene-time";

/**
 * Hora de Salvador em decimal. `initial` vem do servidor, para o HTML já sair com a luz certa.
 * `?hora=2.5` força um momento do dia.
 */
export function useHour(initial: number): number {
  const [hour, setHour] = useState(initial);
  useEffect(() => {
    const forced = new URLSearchParams(location.search).get("hora");
    const fixed = forced === null || forced === "" ? NaN : Number(forced);
    if (fixed >= 0 && fixed < 24) return setHour(fixed);
    const tick = () => setHour(salvadorHour());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);
  return hour;
}
