"use client";

import { type RefObject, useEffect } from "react";
import previews from "@/lib/blur-previews.json";
import { studioArt, type StudioArt } from "../scene.config";

const preview = (file: string) => `url("${(previews as Record<string, string>)[file] ?? ""}")`;

/** As variáveis de cada orientação; o `cover` e os pontos são contas do CSS. */
function variables({ door, hall }: StudioArt) {
  const size = ({ width, height, focus }: StudioArt["hall" | "door"]) => `--ratio:${width / height};--fx:${focus.x / 100};--fy:${focus.y / 100};`;
  const { leaf, hatch, lantern } = door;
  return (
    `.studio-door{${size(door)}--preview:${preview(door.closed)};--light-x:${lantern.x};--light-y:${lantern.y};` +
    `--leaf-x:${leaf.x};--leaf-y:${leaf.y};--leaf-w:${leaf.w};--leaf-h:${leaf.h};` +
    // A portinhola é medida dentro da folha, para tremer e girar com ela.
    `--hatch-x:${((hatch.x - leaf.x) / leaf.w) * 100};--hatch-y:${((hatch.y - leaf.y) / leaf.h) * 100};` +
    `--hatch-w:${(hatch.w / leaf.w) * 100};--hatch-h:${(hatch.h / leaf.h) * 100}}` +
    `.studio-hall{${size(hall)}--preview:${preview(hall.file)};--light-x:${hall.lamp.x};--light-y:${hall.lamp.y}}`
  );
}

const { landscape, portrait } = studioArt;
const css = `${variables(landscape)}@media (max-aspect-ratio:1/1){${variables(portrait)}}`;

function Art({ wide, tall, className, ref }: { wide: string; tall: string; className?: string; ref?: RefObject<HTMLImageElement | null> }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={tall} />
      <img ref={ref} src={wide} alt="" className={className} />
    </picture>
  );
}

/** A porta por fora e o vestíbulo por dentro. Tudo decorativo. */
export function StudioScene({ world, painting, open }: {
  world: RefObject<HTMLDivElement | null>;
  painting: RefObject<HTMLImageElement | null>;
  open: boolean;
}) {
  // A luz e a pintura seguem o ponteiro fino.
  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const follow = (event: PointerEvent) => {
      world.current?.style.setProperty("--px", String((event.clientX / innerWidth) * 2 - 1));
      world.current?.style.setProperty("--py", String((event.clientY / innerHeight) * 2 - 1));
    };
    addEventListener("pointermove", follow);
    return () => removeEventListener("pointermove", follow);
  }, [world]);

  return (
    <div className="studio-scene" aria-hidden="true">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div ref={world} className="studio-world">
        {/* O vestíbulo e a porta aberta só baixam depois da abertura, para não segurá-la. */}
        <div className="studio-stage studio-hall">
          {open && <Art wide={landscape.hall.file} tall={portrait.hall.file} />}
          <span className="studio-glow" />
        </div>
        <div className="studio-stage studio-door">
          <div className="studio-art">
            {open && <Art wide={landscape.door.open} tall={portrait.door.open} className="studio-open" />}
            <Art ref={painting} wide={landscape.door.closed} tall={portrait.door.closed} className="studio-closed" />
            <div className="studio-leaf">
              <Art wide={landscape.door.closed} tall={portrait.door.closed} />
              <span className="studio-hatch" />
            </div>
          </div>
          <span className="studio-glow" />
          <span className="studio-flood" />
        </div>
      </div>
      <div className="studio-veil" />
    </div>
  );
}
