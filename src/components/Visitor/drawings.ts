/**
 * Desenhos do Wallace, do cavalete do hero e da sala "Meus desenhos" (Além do código).
 * Cada um tem dois arquivos em public/desenhos/: `<id>.webp`, inteiro, e `cavalete-<id>.webp`, já na perspectiva da tela.
 */
export const DRAWINGS = [
  { id: "rengoku", title: "Kyojuro Rengoku", from: "Kimetsu no Yaiba", width: 1130 },
  { id: "luffy", title: "Monkey D. Luffy", from: "One Piece", width: 1113 },
  { id: "muzan", title: "Muzan Kibutsuji", from: "Kimetsu no Yaiba", width: 1066 },
  { id: "jinbe", title: "Jinbe", from: "One Piece", width: 1148 },
  { id: "sukuna", title: "Ryomen Sukuna", from: "Jujutsu Kaisen", width: 1134 },
];
export type Drawing = (typeof DRAWINGS)[number];
/** Altura de todos os desenhos inteiros, em pixels. */
export const DRAWING_HEIGHT = 1600;
export const drawingSrc = (id: string) => `/desenhos/${id}.webp`;
export const easelSrc = (id: string) => `/desenhos/cavalete-${id}.webp`;
