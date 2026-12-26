import { heightOf, ledgers, PAGE } from "./score";
import styles from "./hero.module.css";

interface MusicSheetProps {
  notes: number[];
  singing: number | null;
  turning: boolean;
}

/** Pauta a lápis na folha da estante. */
export function MusicSheet({ notes, singing, turning }: MusicSheetProps) {
  return (
    <svg viewBox={`0 0 ${PAGE.width} ${PAGE.height}`} preserveAspectRatio="none" fill="none" className={styles.score} data-turning={turning}>
      <g stroke="currentColor" strokeWidth="0.55" opacity="0.6">
        {[0, 2, 4, 6, 8].map((line) => <path key={line} d={`M7 ${heightOf(line)}H99`} />)}
      </g>
      <path d="M15.6 48.4c0-3.6 5-3.4 4.8.6-.3 4.7-8.6 4.4-8.8-1.6-.2-6.6 8.4-9.2 7.8-17.4-.4-4.6-4.2-3.4-4 2.2l3 27.6c.4 4.4-4.8 4.4-4.8 1.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      {notes.map((note, i) => {
        const x = PAGE.first + i * PAGE.gap;
        const y = heightOf(note);
        const up = note < 4;
        return (
          <g key={i} className={styles.written} data-singing={singing === i || undefined}>
            {ledgers(note).map((line) => <path key={line} d={`M${x - 4.4} ${heightOf(line)}h8.8`} stroke="currentColor" strokeWidth="0.6" />)}
            <ellipse cx={x} cy={y} rx="3" ry="2.2" fill="currentColor" transform={`rotate(-22 ${x} ${y})`} />
            <path d={up ? `M${x + 2.7} ${y - 0.8}v-17` : `M${x - 2.7} ${y + 0.8}v17`} stroke="currentColor" strokeWidth="0.95" />
          </g>
        );
      })}
    </svg>
  );
}
