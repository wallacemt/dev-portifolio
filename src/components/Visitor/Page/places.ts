import type { LivingMotion } from "../Living/living-gl";

/** Em % da pintura. */
interface Spot { x: number; y: number; w: number; h: number }

export interface Place {
  src: string;
  /** Largura dividida pela altura da arte. */
  ratio: number;
  /** Parte que fica à vista quando a janela corta a arte, de 0 a 1. */
  focus: [number, number];
  /** Azul = o que balança com a brisa. Sem máscara, a arte fica parada. */
  mask?: string;
  motion?: LivingMotion;
  /** Toque aqui e uma corda soa. */
  strings?: Spot;
  /** Toque aqui e a luz apaga ou acende; o clarão nasce no centro. */
  lamp?: Spot;
}

/** Lugares pintados das páginas internas. Arte nova: mais uma entrada aqui (docs/landing.md). */
export const PLACES = {
  backstage: {
    src: "/landing/bastidores.jpg", ratio: 1.5, focus: [0.8, 0.3],
    mask: "/landing/mascara-bastidores.png", motion: { flicker: 0.6, wind: 1.3 },
    strings: { x: 43, y: 45, w: 26, h: 15 }, lamp: { x: 78, y: 1, w: 11, h: 13 },
  },
  studio: {
    src: "/landing/oficina.jpg", ratio: 1.5, focus: [1, 0.45],
    mask: "/landing/mascara-oficina.png", motion: { flicker: 0.6, wind: 1.3 },
    strings: { x: 73.5, y: 1, w: 18, h: 23 }, lamp: { x: 57, y: 8, w: 15, h: 18 },
  },
  hands: { src: "/landing/maos-e-cordas.jpg", ratio: 2 / 3, focus: [0.5, 0.4], strings: { x: 42, y: 6, w: 34, h: 62 } },
} satisfies Record<string, Place>;

export type PlaceName = keyof typeof PLACES | "shore" | "room";
