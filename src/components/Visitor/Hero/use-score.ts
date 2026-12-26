import { useEffect, useRef, useState } from "react";
import { dip } from "../Radio/radio";
import { pageTurn, pluckNote } from "./scene-audio";
import { BARS, OPENING, pitchOf } from "./score";

const BEAT_MS = 290;

/** Escreve cada nota tocada; na oitava, a folha toca tudo de volta e vira a página. */
export function useScore() {
  const [notes, setNotes] = useState(OPENING);
  /** Nota que está soando na volta da melodia. */
  const [singing, setSinging] = useState<number | null>(null);
  const [turning, setTurning] = useState(false);
  const written = useRef(OPENING);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const write = (note: number) => {
    pluckNote(pitchOf(note));
    // Cheia: a melodia está tocando e a página ainda não virou.
    if (written.current.length >= BARS) return;
    const melody = [...written.current, note];
    written.current = melody;
    setNotes(melody);
    if (melody.length < BARS) return;
    const later = (run: () => void, ms: number) => timers.current.push(setTimeout(run, ms));
    timers.current = [];
    later(() => dip(BARS * BEAT_MS + 900), 700);
    melody.forEach((sung, i) =>
      later(() => {
        setSinging(i);
        pluckNote(pitchOf(sung), 0.2);
      }, 1000 + i * BEAT_MS),
    );
    const end = 1000 + BARS * BEAT_MS + 700;
    later(() => {
      setSinging(null);
      setTurning(true);
      pageTurn();
    }, end);
    later(() => {
      written.current = [];
      setNotes([]);
      setTurning(false);
    }, end + 520);
  };
  return { notes, singing, turning, write };
}
