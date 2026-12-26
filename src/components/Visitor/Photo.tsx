"use client";
import Image, { type ImageProps } from "next/image";
import { type Ref, useState } from "react";
import previews from "@/lib/blur-previews.json";

const PREVIEWS: Record<string, string> = previews;

/**
 * A imagem da área pública, com o que mostrar enquanto ela não chega: as pinturas do site têm uma miniatura borrada
 * delas mesmas; o que vem de fora (projetos, fotos, desenhos), um brilho no lugar. O brilho fica em `globals.css`.
 */
export default function Photo({ alt, onLoad, onError, ...props }: ImageProps & { ref?: Ref<HTMLImageElement> }) {
  const { src } = props;
  const [seen, setSeen] = useState<ImageProps["src"] | null>(null);
  const preview = typeof src === "string" ? PREVIEWS[src] : undefined;
  const outside = typeof src === "string" && !src.startsWith("/");
  return (
    <Image
      {...props}
      alt={alt}
      {...(preview && { placeholder: "blur" as const, blurDataURL: preview })}
      data-loading={(outside && seen !== src) || undefined}
      onLoad={(event) => {
        setSeen(src);
        onLoad?.(event);
      }}
      onError={(event) => {
        setSeen(src);
        onError?.(event);
      }}
    />
  );
}
