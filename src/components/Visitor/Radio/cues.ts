import { arpeggio, bowNote, brushStroke, churchBells, clothesline, crickets, isSoundOn, pageTurn, projector, setSail, televisionOn } from "../Hero/scene-audio";
import { dip } from "./radio";

/** O som de cada lugar do site. */
const CUES = {
  cinema: projector,
  portrait: bowNote,
  score: pageTurn,
  bells: churchBells,
  strings: arpeggio,
  television: televisionOn,
  clothesline,
  street: crickets,
  studio: brushStroke,
  sail: setSail,
};

export type Cue = keyof typeof CUES;

/** Quem passa de novo logo em seguida não ouve o mesmo som duas vezes. */
const REST_MS = 6000;
const last = new Map<Cue, number>();

/** Toca o som do lugar, só para quem ligou o som do site. A música abaixa enquanto isso. */
export function playCue(cue: Cue) {
  const now = performance.now();
  if (!isSoundOn() || document.hidden || now - (last.get(cue) ?? -REST_MS) < REST_MS) return;
  last.set(cue, now);
  dip();
  CUES[cue]();
}
