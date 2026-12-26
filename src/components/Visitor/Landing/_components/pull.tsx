"use client";
import Image from "@/components/Visitor/Photo";
import { useRef } from "react";
import { useElastic } from "@/hooks/use-elastic";
import { isSoundOn, pluckNote } from "../../Hero/scene-audio";

/** Quanto mais esticada a fita, mais aguda a nota ao soltar. */
const twang = (force: number) => isSoundOn() && pluckNote(196 + force * 3.2, 0.16);

/** A medalha na fita: puxe para qualquer lado e solte. A fita gira, estica e afina junto. */
export function MedalPull({ image }: { image: string | null }) {
  const hang = useRef<HTMLSpanElement>(null);
  const ribbon = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLImageElement>(null);
  const { grip, onClickCapture } = useElastic((x, y) => {
    if (!hang.current || !ribbon.current || !badge.current) return;
    const cloth = ribbon.current.offsetHeight;
    const rest = cloth + badge.current.offsetHeight / 2;
    const extra = Math.hypot(x, rest + y) - rest;
    const stretch = Math.max(0.3, (cloth + extra) / cloth);
    const resting = !x && !y;
    // As animações do CSS (balanço e empurrão) dão lugar à mão.
    hang.current.toggleAttribute("data-pulled", !resting);
    hang.current.style.transform = resting ? "" : `rotate(${-Math.atan2(x, rest + y)}rad)`;
    ribbon.current.style.transform = resting ? "" : `scale(${1 / Math.sqrt(stretch)}, ${stretch})`;
    badge.current.style.transform = resting ? "" : `translateY(${extra}px)`;
  }, twang);
  return (
    <span ref={hang} className="medal-hang" onClickCapture={onClickCapture}>
      <span ref={ribbon} className="medal-ribbon" aria-hidden="true" />
      {image && <Image ref={badge} src={image} alt="" width={256} height={256} draggable={false} className="medal-badge" {...grip} />}
    </span>
  );
}

/** Os outros selos: saem do lugar com a mão e voltam sozinhos. */
export function SealPull({ image }: { image: string }) {
  const seal = useRef<HTMLSpanElement>(null);
  const { grip, onClickCapture } = useElastic((x, y) => {
    if (seal.current) seal.current.style.transform = x || y ? `translate(${x}px, ${y}px) rotate(${x * 0.18}deg)` : "";
  }, twang);
  return (
    <span ref={seal} className="seal-stamp" onClickCapture={onClickCapture} {...grip}>
      <Image src={image} alt="" width={128} height={128} draggable={false} />
    </span>
  );
}
