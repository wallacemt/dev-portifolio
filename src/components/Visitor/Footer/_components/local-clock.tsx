"use client";
import { useEffect, useState } from "react";

/** Que horas são em Salvador: ajuda quem escreve de outro fuso. Só aparece no navegador, porque a página fica em cache. */
export function LocalClock({ locale }: { locale: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString(locale, { timeZone: "America/Bahia", hour: "2-digit", minute: "2-digit" }));
    tick();
    const timer = setInterval(tick, 15_000);
    return () => clearInterval(timer);
  }, [locale]);
  return time && <time className="ml-1.5 whitespace-nowrap tabular-nums text-[var(--ambar)]">{time}</time>;
}
