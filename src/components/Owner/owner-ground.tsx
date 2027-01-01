"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { nightAmount } from "@/components/Visitor/Hero/scene-time";
import { useHour } from "@/hooks/use-hour";
import previews from "@/lib/blur-previews.json";
import { ownerScenes } from "./owner-scenes";

const preview = (file: string) => `url("${(previews as Record<string, string>)[file]}")`;
const reveal = (image: HTMLImageElement) => { image.dataset.loaded = "true"; };

export function OwnerGround({ initialHour }: { initialHour: number }) {
  const pathname = usePathname();
  const { day, night } = Object.values(ownerScenes).find(({ routes }) =>
    routes.some((route) => pathname === route || pathname.startsWith(route + "/"))
  ) ?? ownerScenes.estudio;
  const amount = nightAmount(useHour(initialHour));
  const layers = day.file === night.file && day.portrait === night.portrait ? [day] : [day, night];

  return (
    <div className="owner-ground" style={{ "--owner-night": amount } as CSSProperties} aria-hidden="true">
      {layers.map((painting) => (
        <picture
          key={painting.file}
          className="owner-painting"
          style={{
            "--preview": preview(painting.file),
            "--preview-portrait": preview(painting.portrait),
            "--painting-position": painting.position,
            "--painting-portrait-position": painting.portraitPosition,
          } as CSSProperties}
        >
          <source media="(max-aspect-ratio: 1/1)" srcSet={painting.portrait} />
          <img
            src={painting.file}
            alt=""
            decoding="async"
            fetchPriority="low"
            ref={(image) => { if (image?.complete && image.naturalWidth) reveal(image); }}
            onLoad={(event) => reveal(event.currentTarget)}
          />
        </picture>
      ))}
    </div>
  );
}
