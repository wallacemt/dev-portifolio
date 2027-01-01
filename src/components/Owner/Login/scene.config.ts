/**
 * A arte da entrada do painel. Trocar as pinturas é editar só este arquivo
 * (e rodar `node scripts/blur-previews.mjs`).
 *
 * Retângulos e pontos são em % da pintura, medidos na arte; `focus` é o ponto que
 * o `cover` mantém no mesmo lugar da tela. `door.closed` e `door.open` precisam
 * ser alinhadas pixel a pixel: a folha que gira é um recorte da fechada, com a
 * dobradiça à esquerda. `hatch` é o vão de madeira dentro da moldura de latão.
 */
type Rect = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };
type Size = { width: number; height: number; focus: Point };

export type StudioArt = {
  door: Size & { closed: string; open: string; leaf: Rect; hatch: Rect; lantern: Point };
  hall: Size & { file: string; lamp: Point };
};

export const studioArt: Record<"landscape" | "portrait", StudioArt> = {
  landscape: {
    door: {
      closed: "/owner/porta-fechada.jpg", open: "/owner/porta-aberta.jpg", width: 1672, height: 941, focus: { x: 68, y: 45 },
      leaf: { x: 54.13, y: 13.28, w: 21.59, h: 71.09 },
      hatch: { x: 62.38, y: 31.24, w: 5.98, h: 5.74 },
      lantern: { x: 84.75, y: 25.7 },
    },
    hall: { file: "/owner/vestibulo.jpg", width: 1672, height: 941, focus: { x: 80, y: 40 }, lamp: { x: 91.3, y: 34.3 } },
  },
  portrait: {
    door: {
      closed: "/owner/porta-fechada-celular.jpg", open: "/owner/porta-aberta-celular.jpg", width: 941, height: 1672, focus: { x: 50, y: 20 },
      leaf: { x: 27.63, y: 10.95, w: 38.79, h: 41.99 },
      hatch: { x: 42.4, y: 21.05, w: 10.63, h: 3.17 },
      lantern: { x: 81.19, y: 18.66 },
    },
    hall: { file: "/owner/vestibulo-celular.jpg", width: 941, height: 1672, focus: { x: 85, y: 20 }, lamp: { x: 87.89, y: 21.53 } },
  },
};
