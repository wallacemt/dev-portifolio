/** Olavo, o gato do Wallace, mora no hero: folhas de quadros e o que ele faz em cada estado. */

export type CatSheet = "costas" | "sentado" | "deitado";

/** Quadros lado a lado, todos do mesmo tamanho e apoiados na mesma linha. `w` e `h` são de um quadro, em pixels da arte do quarto. */
export const CAT_SHEETS: Record<CatSheet, { src: string; frames: number; w: number; h: number }> = {
  costas: { src: "/hero/gato-costas.webp", frames: 1, w: 104, h: 150 },
  sentado: { src: "/hero/gato-sentado.webp", frames: 8, w: 80, h: 149 },
  deitado: { src: "/hero/gato-deitado.webp", frames: 8, w: 140, h: 149 },
};

/** Ordem dos quadros dentro das folhas. */
const SIT = { neutral: 0, half: 1, closed: 2, ear: 3, tail: 4, tilt: 5, happy: 6, meow: 7 };
const LIE = { asleep: 0, breath: 1, ear: 2, peek: 3, headUp: 4, rise: 5, stretch: 6, yawn: 7 };

type Step = [frame: number, ms: number];
const blink: Step[] = [[SIT.half, 60], [SIT.closed, 100], [SIT.half, 60]];

export type CatMood = "janela" | "atento" | "curioso" | "carinho" | "mia" | "dorme" | "ouve" | "espia" | "acorda";

/** Sem `next`, a sequência se repete; com `next`, toca uma vez e muda de estado. `rest` volta ao que a hora pede. */
export const CAT_MOODS: Record<CatMood, { sheet: CatSheet; steps: Step[]; next?: CatMood | "rest" }> = {
  janela: { sheet: "costas", steps: [[0, 60_000]] },
  atento: {
    sheet: "sentado",
    steps: [
      [SIT.neutral, 2600], ...blink,
      [SIT.neutral, 3100], [SIT.tail, 460], [SIT.neutral, 420], [SIT.tail, 460],
      [SIT.neutral, 2300], [SIT.ear, 520],
      [SIT.neutral, 1700], ...blink, [SIT.neutral, 180], ...blink,
    ],
  },
  curioso: { sheet: "sentado", steps: [[SIT.tilt, 1700], [SIT.neutral, 300]], next: "rest" },
  carinho: { sheet: "sentado", steps: [[SIT.half, 110], [SIT.happy, 2500], [SIT.half, 160]], next: "rest" },
  mia: { sheet: "sentado", steps: [[SIT.neutral, 90], [SIT.meow, 560], [SIT.neutral, 700]], next: "rest" },
  dorme: { sheet: "deitado", steps: [[LIE.asleep, 1900], [LIE.breath, 1700]] },
  ouve: { sheet: "deitado", steps: [[LIE.ear, 260], [LIE.asleep, 160], [LIE.ear, 240]], next: "dorme" },
  espia: { sheet: "deitado", steps: [[LIE.peek, 2400]], next: "dorme" },
  acorda: { sheet: "deitado", steps: [[LIE.headUp, 800], [LIE.rise, 380], [LIE.stretch, 1300], [LIE.yawn, 950]], next: "atento" },
};

/** O que ele faz sozinho em cada hora. */
export function catMoodOf(hour: number): CatMood {
  if (hour < 5) return "janela";
  if (hour < 9) return "atento";
  if (hour < 16) return "dorme";
  return hour < 19 ? "janela" : "atento";
}

/** Resposta ao clique: dormindo ele espia, na segunda vez levanta; acordado ganha carinho e, se insistir, mia. */
export function catReaction(mood: CatMood): CatMood {
  if (mood === "dorme" || mood === "ouve") return "espia";
  if (mood === "espia") return "acorda";
  if (mood === "acorda") return "acorda";
  return mood === "carinho" ? "mia" : "carinho";
}
