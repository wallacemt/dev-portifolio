"use client";
import { DayNight } from "./DayNight";
import { ShoreLife } from "./Life";

/** A orla com quem passa por ela. De noite ou com chuva, a areia fica vazia. */
export const ShoreScene = ({ hour, priority }: { hour: number; priority?: boolean }) => (
  <DayNight hour={hour} place="shore" priority={priority}>
    {({ night, raining }) => <ShoreLife quiet={raining || night > 0.5} />}
  </DayNight>
);
