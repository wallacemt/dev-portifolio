"use client";
import { useEffect } from "react";
import { useHour } from "@/hooks/use-hour";
import { nightAmount } from "../Hero/scene-time";

/** Leva a luz da hora para o CSS de todas as páginas: `--night` vai de 0 (dia) a 1 (noite). */
export function Daylight({ hour }: { hour: number }) {
  const night = nightAmount(useHour(hour));
  useEffect(() => {
    document.documentElement.style.setProperty("--night", night.toFixed(3));
  }, [night]);
  return null;
}
