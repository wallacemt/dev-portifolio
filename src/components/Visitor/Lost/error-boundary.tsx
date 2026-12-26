"use client";
import dynamic from "next/dynamic";

/** Só baixa quando algo quebra. */
const Blackout = dynamic(() => import("./Blackout").then((module) => module.Blackout));

/** Para os `error.tsx` das áreas. */
export default function PageError({ error }: { error: Error & { digest?: string } }) {
  return <Blackout digest={error.digest} />;
}
