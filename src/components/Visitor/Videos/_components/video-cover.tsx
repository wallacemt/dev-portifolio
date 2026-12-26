"use client";
import Image from "@/components/Visitor/Photo";
import { useState } from "react";
import { youtubeCover } from "@/utilis/youtube";

/** Capa do vídeo em alta; vídeos antigos que não têm essa versão voltam para a menor. */
export function VideoCover({ src, sizes, className }: { src: string; sizes: string; className?: string }) {
  const [small, setSmall] = useState(false);
  return <Image src={small ? src : youtubeCover(src)} alt="" fill sizes={sizes} quality={90} onError={() => setSmall(true)} className={className} />;
}
