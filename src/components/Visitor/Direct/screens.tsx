"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { getSiteURL } from "@/lib/axios";
import { isRadioHost } from "@/lib/radio-app";
import { useHour } from "@/hooks/use-hour";
import { useWeather } from "@/hooks/use-weather";
import type { DrawingsTexts, LabeledDrawing } from "@/services/drawings";
import type { Weather } from "@/services/weather";
import { Flank, Outside } from "../Hero/Landscape";
import { wake } from "../Hero/scene-audio";
import type { SceneTexts } from "../Hero/scene-texts";
import { clockOf, nightAmount, sunsetAmount } from "../Hero/scene-time";
import { WindowView } from "../Hero/WindowView";
import { DrawingDialog } from "../Landing/_components/drawing-dialog";
import { DayNight } from "../Living/DayNight";
import { arrive, onFirstTouch, setSea } from "../Radio/radio";
import { RadioView } from "../Radio/RadioView";
import { useWayOut } from "./use-way-out";

interface ScreenProps {
  /** Endereço para onde se sai. */
  home: string;
  /** Hora de Salvador no servidor. */
  hour: number;
}
const nothing = () => {};

export function RadioScreen({ home, hour, texts }: ScreenProps & { texts: SceneTexts }) {
  const { leaving, leave } = useWayOut(home);
  const [portfolio, setPortfolio] = useState<string>();
  useEffect(() => arrive(), []);
  // Só o navegador sabe por qual endereço a página foi aberta sem tirá-la do cache.
  useEffect(() => {
    if (isRadioHost(location.host)) setPortfolio(new URL(home, getSiteURL()).href);
  }, [home]);
  return <RadioView texts={texts} leaving={leaving} onLeave={leave} onClosed={nothing} direct={{ hour, invite: texts.hint }} portfolio={portfolio} />;
}

export function WindowScreen({ home, hour, weather, texts }: ScreenProps & { weather: Weather; texts: SceneTexts }) {
  const { leave } = useWayOut(home);
  const now = useHour(hour);
  const { raining, temperature } = useWeather(weather);
  const air = { night: nightAmount(now), sunset: sunsetAmount(now), raining };
  // O navegador só solta o som do mar depois de um toque.
  useEffect(() => onFirstTouch(wake, "button"), []);
  useEffect(() => {
    setSea(true, raining);
    return () => setSea(false);
  }, [raining]);
  return (
    <WindowView direct texts={texts} clock={clockOf(now)} temperature={temperature} raining={raining} onLeave={leave} onClose={nothing} flank={<Flank {...air} />}>
      <Outside {...air} />
    </WindowView>
  );
}

export function DrawingsScreen({ home, hour, drawings, texts }: ScreenProps & { drawings: LabeledDrawing[]; texts: DrawingsTexts }) {
  const { leaving, leave } = useWayOut(home);
  const [index, setIndex] = useState(0);
  return (
    <>
      <div className="direct-room" aria-hidden="true" style={{ opacity: leaving ? 0 : undefined } as CSSProperties}><DayNight hour={hour} place="room" priority /></div>
      <DrawingDialog drawings={drawings} index={index} onChange={setIndex} onClose={leave} texts={texts} />
    </>
  );
}
