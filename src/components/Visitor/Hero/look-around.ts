/** Para onde a vista aponta: -1 a 1 em cada eixo, e a aproximação. */
export interface Aim {
  x: number;
  y: number;
  zoom: number;
}

export const REST: Aim = { x: 0, y: 0, zoom: 1 };
export const MAX_ZOOM = 2;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** O mais longe que dá para recuar: a pintura inteira de alto a baixo. Os lados continuam no reflexo dela (WindowView). */
export const farthest = (width: number, height: number) => height / viewSize(width, height).h;

export const steer = (aim: Aim, by: Partial<Aim>, min = 1): Aim => ({
  x: clamp(aim.x + (by.x ?? 0), -1, 1),
  y: clamp(aim.y + (by.y ?? 0), -1, 1),
  zoom: clamp(aim.zoom + (by.zoom ?? 0), min, MAX_ZOOM),
});

/** Sem ninguém mexer, o olhar passeia devagar em volta da distância escolhida, sem repetir o mesmo caminho. */
export const wander = (seconds: number, zoom = 1): Aim => ({
  x: Math.sin(seconds * 0.071) * 0.85,
  y: Math.sin(seconds * 0.047 + 1) * 0.6,
  zoom: Math.min(MAX_ZOOM, zoom + 0.12 - Math.cos(seconds * 0.05) * 0.12),
});

/** A pintura sempre cobre a janela, com sobra para olhar em volta. */
export function viewSize(width: number, height: number, margin = 1.16) {
  const w = Math.max(width, height * 1.5) * margin;
  return { w, h: w / 1.5 };
}

/** Deslocamento em pixels do centro da pintura, sem nunca mostrar a borda; se ela couber inteira, fica no centro. */
export function offsetOf(aim: Aim, size: { w: number; h: number }, width: number, height: number) {
  const half = (full: number, seen: number) => Math.max(0, (full * aim.zoom - seen) / 2);
  return { x: -aim.x * half(size.w, width), y: -aim.y * half(size.h, height) };
}
