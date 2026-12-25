import type { CSSProperties } from "react";
import type { LivingMotion } from "../Living/living-gl";

/** Arte com uma tela em branco, onde o site mostra uma imagem de verdade. */
interface PaintedArt {
  src: string;
  /** O que se mexe: vermelho = nuvens, verde = água, azul = folhagem. */
  mask: string;
  motion?: LivingMotion;
  width: number;
  height: number;
  /** Posição da tela em branco, em pixels sobre a arte. */
  screen: { x: number; y: number; w: number; h: number };
}

export interface PaintedScene {
  /** Janela deitada: texto ao lado da tela. */
  wide: PaintedArt;
  /** Celular e tablet em pé: texto abaixo da tela. */
  tall: PaintedArt;
}

export const CINEMA: PaintedScene = {
  wide: { src: "/landing/cinema.jpg", mask: "/landing/mascara-cinema.png", motion: { flicker: 0.5, wheels: [[749 / 1536, 736 / 1024, 52 / 1024, -0.22], [843 / 1536, 758 / 1024, 39 / 1024, -0.3]] }, width: 1536, height: 1024, screen: { x: 597, y: 194, w: 841, h: 461 } },
  tall: { src: "/landing/cinema-celular.jpg", mask: "/landing/mascara-cinema-celular.png", motion: { flicker: 0.5 }, width: 1024, height: 1536, screen: { x: 117, y: 331, w: 790, h: 443 } },
};

export const TELEVISION: PaintedScene = {
  wide: { src: "/landing/televisao-sala.jpg", mask: "/landing/mascara-tv.png", motion: { flicker: 0.35, wind: 0.4 }, width: 1536, height: 1024, screen: { x: 131, y: 323, w: 712, h: 370 } },
  tall: { src: "/landing/televisao-sala-celular.jpg", mask: "/landing/mascara-tv-celular.png", motion: { flicker: 0.35, wind: 0.4 }, width: 1024, height: 1536, screen: { x: 132, y: 382, w: 707, h: 371 } },
};

const pct = (value: number, total: number) => `${((value / total) * 100).toFixed(3)}%`;

/** Posição da tela nas duas artes; `scenes.css` escolhe qual vale. */
export function screenPlace({ wide, tall }: PaintedScene): CSSProperties {
  const vars = (prefix: string, { width, height, screen }: PaintedArt) => ({
    [`--${prefix}x`]: pct(screen.x, width),
    [`--${prefix}y`]: pct(screen.y, height),
    [`--${prefix}w`]: pct(screen.w, width),
    [`--${prefix}h`]: pct(screen.h, height),
  });
  return { ...vars("w", wide), ...vars("t", tall) } as CSSProperties;
}
