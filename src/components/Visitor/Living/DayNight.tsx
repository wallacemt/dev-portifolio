"use client";
import Image from "@/components/Visitor/Photo";
import type { ReactNode } from "react";
import { useHour } from "@/hooks/use-hour";
import { useWeather } from "@/hooks/use-weather";
import { CLEAR } from "@/services/weather";
import { nightAmount, sunsetAmount } from "../Hero/scene-time";
import { ROOM, VIEW, viewMask } from "../Hero/scene.config";
import { LivingImage } from "./LivingImage";

interface DayNightProps {
  /** Hora de Salvador no servidor (`salvadorHour()`). */
  hour: number;
  /** A orla do hero ou o quarto dele. */
  place: "shore" | "room";
  priority?: boolean;
  children?: (state: { night: number; raining: boolean }) => ReactNode;
}

/** A mesma pintura do hero em outro lugar do site, na luz da hora de Salvador: de tarde, de noite ou no meio do caminho. */
export function DayNight({ hour, place, priority, children }: DayNightProps) {
  const now = useHour(hour);
  const night = nightAmount(now);
  // O quarto não tem arte de fim de tarde: só a orla.
  const sunset = place === "shore" ? sunsetAmount(now) : 0;
  const { raining } = useWeather(CLEAR);
  const sky = raining ? "rain" : "clear";
  const image = { alt: "", sizes: "100vw", priority };
  const layer = (time: "day" | "sunset" | "night") => (
    <span className="absolute inset-0" style={{ opacity: { day: 1, sunset, night }[time] }}>
      {place === "shore" ? (
        <LivingImage key={sky} src={VIEW[time][sky]} mask={viewMask(time, sky)} {...image} />
      ) : (
        <Image src={ROOM[time === "night" ? "night" : "day"].on} fill quality={85} {...image} alt="" />
      )}
    </span>
  );
  return (
    <>
      {night < 1 && sunset < 1 && layer("day")}
      {sunset > 0 && layer("sunset")}
      {night > 0 && layer("night")}
      {children?.({ night, raining })}
    </>
  );
}
