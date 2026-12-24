"use client";
import { useEffect, useState } from "react";
import type { Weather } from "@/services/weather";

let request: Promise<Weather | null> | null = null;

/** Começa com o tempo do servidor e confirma no navegador. `?clima=chuva` ou `?clima=limpo` força o estado. */
export function useWeather(initial: Weather): Weather {
  const [weather, setWeather] = useState(initial);
  useEffect(() => {
    const forced = new URLSearchParams(location.search).get("clima");
    if (forced) return setWeather((current) => ({ ...current, raining: forced === "chuva" }));
    let active = true;
    request ??= fetch("/api/weather").then((response) => (response.ok ? response.json() : null)).catch(() => null);
    void request.then((latest) => active && latest && setWeather(latest));
    return () => {
      active = false;
    };
  }, []);
  return weather;
}
