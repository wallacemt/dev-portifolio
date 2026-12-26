/** A folha ao lado da mesa: guarda as notas que a pessoa toca. Posição 0 é a linha de baixo da pauta (mi). */
const PITCH: Record<number, number> = { [-5]: 196, [-1]: 293.66, 0: 329.63, 2: 392, 3: 440, 4: 493.88, 6: 587.33, 7: 659.25 };

/** Notas que cabem na folha; cheia, ela toca a melodia e vira a página. */
export const BARS = 8;
/** Duas notas já escritas: um convite para continuar. */
export const OPENING = [2, 4];
/** Sol, ré, lá e mi: as cordas soltas do violino. */
export const STRING_NOTES = [-5, -1, 3, 7];
/** Pela folha só entram notas que combinam entre si: qualquer sequência soa bem. */
const TAPPED = [-1, 0, 2, 3, 4, 6, 7];

/** Medidas da folha, nas unidades do desenho. */
export const PAGE = { width: 105, height: 90, base: 54, step: 3, first: 29, gap: 9.2 };

export const pitchOf = (note: number) => PITCH[note];
export const heightOf = (note: number) => PAGE.base - note * PAGE.step;

/** Nota mais perto da altura tocada; `share` vai de 0, no alto da folha, a 1. */
export function noteAt(share: number) {
  const wanted = (PAGE.base - share * PAGE.height) / PAGE.step;
  return TAPPED.reduce((best, note) => (Math.abs(note - wanted) < Math.abs(best - wanted) ? note : best));
}
/** Pelo teclado não há altura: a melodia passeia pela escala. */
export const nextNote = (written: number[]) => TAPPED[(written.length * 3 + (written.at(-1) ?? 0) + 7) % TAPPED.length];

/** Riscos extras das notas abaixo da pauta. */
export const ledgers = (note: number) => Array.from({ length: Math.max(0, Math.floor(-note / 2)) }, (_, i) => -2 * (i + 1));
