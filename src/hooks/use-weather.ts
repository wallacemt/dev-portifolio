"use client";
import { useEffect, useState } from "react";
import type { Weather } from "@/services/weather";

/** De quanto em quanto tempo a página aberta confere o céu de novo. */
const REFRESH_MS = 2 * 60_000;
/** Componentes montados juntos dividem o mesmo pedido. */
const SHARE_MS = 10_000;

let request: Promise<Weather | null> | null = null;
let askedAt = 0;

function latestWeather() {
  if (!request || Date.now() - askedAt > SHARE_MS) {
    askedAt = Date.now();
    request = fetch("/api/weather")
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
  }
  return request;
}

/** Começa com o tempo do servidor e o mantém em dia. `?clima=chuva` ou `?clima=limpo` força o estado. */
export function useWeather(initial: Weather): Weather {
  const [weather, setWeather] = useState(initial);
  useEffect(() => {
    const forced = new URLSearchParams(location.search).get("clima");
    if (forced) return setWeather((current) => ({ ...current, raining: forced === "chuva" }));
    let active = true;
    const update = () => {
      if (document.hidden) return;
      const asked = latestWeather();
      // Uma resposta atrasada não passa por cima da leitura de um pedido mais novo.
      void asked.then((latest) => active && asked === request && latest && setWeather(latest));
    };
    update();
    const timer = setInterval(update, REFRESH_MS);
    document.addEventListener("visibilitychange", update);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return weather;
}
