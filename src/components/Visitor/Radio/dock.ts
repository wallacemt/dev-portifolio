/** Onde a pessoa deixou o tocador: colado em um lado da tela, a uma altura de 0 (alto) a 1 (embaixo). */
export interface Dock {
  side: "left" | "right";
  y: number;
  hidden: boolean;
}

export const DISC = 48;
/** Espaço livre em cima (cabeçalho) e embaixo; os mesmos de `--y`, no radio.css. */
const TOP = 84;
const BOTTOM = 14;
/** Empurrar o disco esse tanto para fora da tela o esconde. */
const PUSH_OUT = 14;
const KEY = "radio:dock";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Em tela pequena os textos começam à esquerda, então o disco nasce à direita. */
export const defaultDock = (small: boolean): Dock => ({ side: small ? "right" : "left", y: 1, hidden: false });

/** Onde o disco fica depois de solto com o centro em `x`, `y`. */
export function dropAt(x: number, y: number, width: number, height: number): Dock {
  const room = Math.max(1, height - TOP - BOTTOM - DISC);
  return {
    side: x < width / 2 ? "left" : "right",
    y: clamp((y - DISC / 2 - TOP) / room),
    hidden: x < DISC / 2 - PUSH_OUT || x > width - DISC / 2 + PUSH_OUT,
  };
}

/** As setas também movem o tocador, para quem não arrasta. */
export function nudge(dock: Dock, key: string): Dock | null {
  if (key === "ArrowUp") return { ...dock, y: clamp(dock.y - 0.1) };
  if (key === "ArrowDown") return { ...dock, y: clamp(dock.y + 0.1) };
  if (key === "ArrowLeft") return { ...dock, side: "left" };
  return key === "ArrowRight" ? { ...dock, side: "right" } : null;
}

export function readDock(fallback: Dock): Dock {
  try {
    const { side, y, hidden } = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Dock>;
    if ((side === "left" || side === "right") && typeof y === "number" && y >= 0 && y <= 1) return { side, y, hidden: hidden === true };
  } catch {
    // Valor estragado ou armazenamento bloqueado: fica o lugar padrão.
  }
  return fallback;
}

export function saveDock(dock: Dock) {
  try {
    localStorage.setItem(KEY, JSON.stringify(dock));
  } catch {
    // Vale só nesta página.
  }
}
