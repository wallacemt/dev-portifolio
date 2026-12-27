/**
 * Tudo que muda na cena do hero fica aqui: arte, objetos, horários e faixas.
 * Passo a passo para cada mudança: docs/landing.md
 */

/** Posições medidas em pixels sobre a arte original. */
export const ART = { width: 1536, height: 1024 };

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Converte a posição na arte para porcentagem, para acompanhar qualquer tamanho de tela. */
export const place = ({ x, y, w, h }: Rect) => ({
  left: `${(x / ART.width) * 100}%`,
  top: `${(y / ART.height) * 100}%`,
  width: `${(w / ART.width) * 100}%`,
  height: `${(h / ART.height) * 100}%`,
});

/**
 * As quatro artes precisam ter exatamente o mesmo enquadramento: uma se dissolve na outra.
 * `off` é a mesma pintura com o abajur apagado.
 */
export const ROOM = {
  day: { on: "/hero/tarde-radio.jpg", off: "/hero/tarde-apagada-radio.jpg" },
  night: { on: "/hero/madrugada-radio.jpg", off: "/hero/madrugada-apagada-radio.jpg" },
};

/** Paisagem atrás da moldura, no mesmo enquadramento em todas. `rain` só aparece quando chove de verdade em Salvador. */
export const VIEW = {
  day: { clear: "/hero/paisagem-tarde.jpg", rain: "/hero/paisagem-tarde-chuva.jpg" },
  sunset: { clear: "/hero/paisagem-por-do-sol.jpg", rain: "/hero/paisagem-por-do-sol-chuva.jpg" },
  night: { clear: "/hero/paisagem-noite-limpa.jpg", rain: "/hero/paisagem-madrugada.jpg" },
};

/** Onde a paisagem se mexe: vermelho = nuvens, verde = mar, azul = palmeiras. */
const VIEW_MASK = "/hero/mascara-paisagem.png";
/** Na noite limpa o céu fica parado: arrastar as nuvens arrastaria a lua junto, e ela apareceria em dobro. */
const VIEW_MASK_STILL_SKY = "/hero/mascara-paisagem-noite.png";
/** No pôr do sol o céu também fica parado, com chuva ou sem: o sol apareceria torto. */
export const viewMask = (time: keyof typeof VIEW, sky: "clear" | "rain") => (time === "sunset" || (time === "night" && sky === "clear") ? VIEW_MASK_STILL_SKY : VIEW_MASK);

export const WINDOW: Rect = { x: 557, y: 37, w: 556, h: 454 };
/** Visor do rádio: o texto é de verdade, por cima da pintura. */
export const DISPLAY: Rect = { x: 657.3, y: 593.8, w: 94.6, h: 40.5 };
/** Botão de sintonia do rádio, onde o disco da abertura pousa. */
export const KNOB: Rect = { x: 732, y: 642.3, w: 20.8, h: 20.8 };

export type ObjectId = "radio" | "violin" | "lamp" | "computer" | "controller" | "easel" | "stand";

export interface SceneObject {
  /** Também é a chave do rótulo em `hero.scene` no i18n do backend. */
  id: ObjectId;
  rect: Rect;
  /** Com `href`, o objeto vira link para uma seção ou página. */
  href?: string;
  /** PNG transparente para objetos que não estão pintados na arte. */
  image?: string;
}

export const OBJECTS: SceneObject[] = [
  { id: "radio", rect: { x: 582, y: 571, w: 184, h: 120 } },
  { id: "lamp", rect: { x: 466, y: 534, w: 114, h: 158 } },
  { id: "controller", rect: { x: 773, y: 648, w: 73, h: 42 } },
  { id: "stand", rect: { x: 903, y: 549, w: 126, h: 93 } },
  { id: "computer", rect: { x: 1160, y: 458, w: 198, h: 146 }, href: "#projetos" },
  { id: "violin", rect: { x: 1241, y: 62, w: 122, h: 336 } },
  { id: "easel", rect: { x: 1374, y: 420, w: 162, h: 250 } },
];

/**
 * Imagem colada em um objeto inclinado da pintura. `clip` são os cantos do objeto dentro de `rect`;
 * `box` é a folha por baixo, posta de lado por `matrix`. Tudo em % para valer em qualquer tamanho.
 */
export interface Sheet {
  rect: Rect;
  clip: string;
  box: { left: string; top: string; width: string; height: string };
  matrix: string;
}
/** Tela do cavalete. O 0,68 achata o desenho: ela está virada para o lado. */
export const EASEL_SHEET: Sheet = {
  rect: { x: 1384, y: 422, w: 152, h: 246 },
  clip: "polygon(30.4% 3.4%, 100% 1.5%, 100% 22.5%, 78% 98.7%, 3.3% 93.1%)",
  box: { left: "29.2%", top: "-1.4%", width: "117.2%", height: "99.1%" },
  matrix: "matrix(0.68, 0.0268, -0.1826, 1, 0, 0)",
};
/** Tela do computador. */
export const SCREEN_SHEET: Sheet = {
  rect: { x: 1163, y: 461, w: 191.5, h: 123.5 },
  clip: "polygon(3.6% 3.4%, 99.2% 0.9%, 97.4% 99.1%, 0.8% 97%)",
  box: { left: "2.4%", top: "0.6%", width: "98%", height: "99%" },
  matrix: "matrix(1, -0.0019, -0.0384, 1, 0, 0)",
};
/** Folha da estante ao lado da mesa, onde ficam as notas (`MusicSheet.tsx`). */
export const SCORE_SHEET: Sheet = {
  rect: { x: 903, y: 549, w: 126, h: 93 },
  clip: "polygon(15.8% 0, 99% 0, 86.5% 100%, 0.6% 96%)",
  box: { left: "15.8%", top: "1%", width: "83%", height: "96%" },
  matrix: "matrix(1, 0.012, -0.195, 1, 0, 0)",
};
/** Estilos de quem corta e de quem inclina. */
export const lay = ({ rect, clip, box, matrix }: Sheet) => ({ outer: { ...place(rect), clipPath: clip }, inner: { ...box, transform: matrix } });

/** Relógio digital apoiado no parapeito. */
export const CLOCK: Rect = { x: 978, y: 447, w: 122, h: 57.7 };

/** Centro do gato e linha do parapeito onde ele se apoia. Quadros e comportamento em cat-moods.ts. */
export const CAT = { x: 730, floor: 505 };
