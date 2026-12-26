"use client";
import type { ImageProps } from "next/image";
import Image from "@/components/Visitor/Photo";
import { useEffect, useRef, useState } from "react";
import { animatePainting, type LivingMotion } from "./living-gl";

interface LivingImageProps extends Omit<ImageProps, "src" | "fill" | "onLoad"> {
  src: string;
  /** Vermelho = nuvens, verde = água, azul = folhagem. */
  mask: string;
  motion?: LivingMotion;
  onLoad?: () => void;
}

const STILL: LivingMotion = {};

/**
 * Pintura que se mexe: nuvens passam, o mar ondula e as folhas balançam.
 * A imagem comum continua por baixo; sem WebGL ou com movimento reduzido, é ela que aparece.
 */
export function LivingImage({ src, mask, motion = STILL, onLoad, alt, ...image }: LivingImageProps) {
  const picture = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  const loaded = () => {
    setReady(true);
    onLoad?.();
  };
  return (
    <>
      <Image ref={picture} src={src} alt={alt} fill onLoad={loaded} {...image} />
      {ready && <Animation key={`${src} ${motion.wind ?? 1}`} picture={picture} mask={mask} motion={motion} className={image.className} />}
    </>
  );
}

function Animation({ picture, mask, motion, className }: { picture: React.RefObject<HTMLImageElement | null>; mask: string; motion: LivingMotion; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    const art = picture.current;
    // Arte escondida pelo CSS (a versão do outro formato de tela) não gasta GPU.
    if (!el || !art || !el.offsetParent || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | null = null;
    let active = true;
    const shape = new window.Image();
    shape.src = mask;
    void Promise.all([shape.decode(), art.decode()]).then(
      () => { if (active) stop = animatePainting(el, art, shape, motion, () => setLive(true)); },
      () => {},
    );
    return () => {
      active = false;
      stop?.();
    };
  }, [picture, mask, motion]);
  return <canvas ref={canvas} aria-hidden="true" className={className} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", visibility: live ? "visible" : "hidden" }} />;
}
