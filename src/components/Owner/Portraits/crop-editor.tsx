"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { type Crop, fullCrop, maxZoom, panCrop, type Size, zoomCrop, zoomOf } from "@/lib/crop";

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Moldura do tamanho da landing: arrastar escolhe a área; roda, pinça do trackpad ou controle aproxima. */
export function CropEditor({ src, crop, onChange }: { src: string; crop: Crop | null; onChange: (crop: Crop) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const held = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const shown = size && (crop ?? fullCrop(size));

  // A roda aproxima a foto sem rolar o formulário.
  const latest = useRef({ size, shown, onChange });
  latest.current = { size, shown, onChange };
  useEffect(() => {
    const el = frame.current;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const { size, shown, onChange } = latest.current;
      if (size && shown) onChange(zoomCrop(shown, size, zoomOf(shown, size) * Math.exp(-event.deltaY * 0.0012)));
    };
    el?.addEventListener("wheel", wheel, { passive: false });
    return () => el?.removeEventListener("wheel", wheel);
  }, []);

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button || !shown) return;
    held.current = { x: event.clientX, y: event.clientY, crop: shown };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const from = held.current;
    if (!from || !size) return;
    const scale = from.crop.width / event.currentTarget.clientWidth;
    onChange(panCrop(from.crop, size, (from.x - event.clientX) * scale, (from.y - event.clientY) * scale));
  };
  const drop = () => {
    held.current = null;
  };
  const nudge = (event: KeyboardEvent) => {
    const step = ARROWS[event.key];
    if (!step || !size || !shown) return;
    event.preventDefault();
    onChange(panCrop(shown, size, step[0] * shown.width * 0.03, step[1] * shown.height * 0.03));
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={frame} role="group" tabIndex={0} aria-label="Área da foto que aparece. Use as setas para mover."
        className="relative aspect-4/5 w-full cursor-grab touch-none overflow-hidden rounded-md bg-black/40 select-none focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
        onPointerDown={grab} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} onKeyDown={nudge}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- precisa do tamanho original e aceita foto ainda não enviada */}
        <img
          src={src} alt="" draggable={false} className="absolute max-w-none"
          onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => setSize({ width, height })}
          style={size && shown ? {
            width: `${(size.width / shown.width) * 100}%`, height: `${(size.height / shown.height) * 100}%`,
            left: `${(-shown.x / shown.width) * 100}%`, top: `${(-shown.y / shown.height) * 100}%`,
          } : { opacity: 0 }}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent_33.2%,#fff5_33.2%_33.5%,transparent_33.5%_66.5%,#fff5_66.5%_66.8%,transparent_66.8%),linear-gradient(transparent_33.2%,#fff5_33.2%_33.5%,transparent_33.5%_66.5%,#fff5_66.5%_66.8%,transparent_66.8%)]" />
      </div>
      {size && shown && (
        maxZoom(size) > 1.02 ? (
          <label className="flex items-center gap-3 text-sm">
            Zoom
            <input
              type="range" min={1} max={maxZoom(size)} step={0.01} value={zoomOf(shown, size)} className="h-8 flex-1 accent-[var(--role-action,#ffb865)]"
              onChange={(event) => onChange(zoomCrop(shown, size, Number(event.target.value)))}
            />
          </label>
        ) : <p className="text-xs text-muted-foreground">Foto pequena: aproximar deixaria a imagem borrada.</p>
      )}
    </div>
  );
}
