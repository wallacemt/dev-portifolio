"use client";
import Image from "@/components/Visitor/Photo";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { RoomCat } from "../Hero/Cat";
import { lampClick, pluck } from "../Hero/scene-audio";
import { DayNight } from "../Living/DayNight";
import { LivingImage } from "../Living/LivingImage";
import { PLACES, type Place, type PlaceName } from "./places";

export interface PlaceLabels { violin: string; roomLight: string; cat: string }

const OPEN_STRINGS = 4;
const spot = ({ x, y, w, h }: NonNullable<Place["strings"]>) => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });

/** O lugar da página, vivo como a landing: a arte acompanha o ponteiro, balança na brisa, tem poeira na luz e coisas para tocar. */
export function PlaceScene({ place, hour, labels, priority }: { place: PlaceName; hour: number; labels: PlaceLabels; priority?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(true);
  const [rung, setRung] = useState(0);
  const art: Place | null = place === "shore" || place === "room" ? null : PLACES[place];
  const [fx, fy] = art?.focus ?? [place === "room" ? 0.55 : 0.8, place === "room" ? 0.4 : 0.42];
  const ratio = art?.ratio ?? 1.5;
  const sizes = ratio < 1 ? "(max-aspect-ratio: 2/3) 67vh, 100vw" : "(max-width: 767px) 82vh, (max-aspect-ratio: 3/2) 150vh, 100vw";

  const lean = (event: PointerEvent) => {
    const el = root.current;
    if (!el || event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    el.style.setProperty("--lean-x", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    el.style.setProperty("--lean-y", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  };
  const ring = () => {
    pluck(rung % OPEN_STRINGS);
    navigator.vibrate?.(12);
    setRung(rung + 1);
  };
  const lamp = art?.lamp;

  return (
    <div ref={root} className="place" data-lit={lit} onPointerMove={lean} style={{ "--ratio": ratio, "--fx": fx, "--fy": fy } as CSSProperties}>
      <div className="place-stage">
        <div className="place-art" aria-hidden="true">
          {!art ? <DayNight hour={hour} place={place as "shore" | "room"} priority={priority} />
            : art.mask ? <LivingImage src={art.src} mask={art.mask} motion={art.motion} alt="" sizes={sizes} priority={priority} quality={85} />
            : <Image src={art.src} alt="" fill sizes={sizes} priority={priority} quality={85} />}
        </div>
        <span className="place-dark" aria-hidden="true" />
        {lamp && <span className="place-glow" aria-hidden="true" style={{ left: `${lamp.x + lamp.w / 2}%`, top: `${lamp.y + lamp.h / 2}%` }} />}
        <span className="place-dust" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--n": i } as CSSProperties} />)}</span>
        {art?.strings && (
          <button type="button" className="place-touch" style={spot(art.strings)} aria-label={labels.violin} data-tip={labels.violin} onClick={ring}>
            {rung > 0 && <span key={rung} className="place-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></span>}
          </button>
        )}
        {lamp && <button type="button" className="place-touch" style={spot(lamp)} aria-pressed={lit} aria-label={labels.roomLight} data-tip={labels.roomLight} onClick={() => { lampClick(!lit); setLit(!lit); }} />}
        {place === "room" && <RoomCat hour={hour} label={labels.cat} />}
      </div>
    </div>
  );
}
