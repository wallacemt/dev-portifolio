import styles from "./hero.module.css";

interface SoundButtonProps {
  on: boolean;
  label: string;
  onToggle: () => void;
  /** Dica do cursor, quando diz mais que o rótulo. */
  tip?: string;
}

/** Disco de vinil: riscado e parado sem som; girando e soltando ondas com som. */
export function SoundButton({ on, label, onToggle, tip = label }: SoundButtonProps) {
  return (
    <button type="button" className={styles.soundButton} onClick={onToggle} aria-pressed={on} aria-label={label} data-tip={tip}>
      <svg viewBox="4 5 42 38" fill="none" aria-hidden="true">
        <g className={styles.vinyl}>
          <circle cx="21" cy="24" r="14" fill="#0f0624" stroke="#fbefdd" strokeWidth="1.6" />
          <path d="M12.5 24a8.5 8.5 0 0 1 8.5-8.5M29.5 24a8.5 8.5 0 0 1-8.5 8.5" stroke="#fbefdd" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="21" cy="24" r="4.4" fill="#f2703d" />
          <circle cx="21" cy="24" r="1.1" fill="#0f0624" />
        </g>
        <g className={styles.waves} stroke="#ffb865" strokeWidth="1.8" strokeLinecap="round">
          <path d="M38.5 17.5a11 11 0 0 1 0 13" />
          <path d="M42.5 14a17 17 0 0 1 0 20" />
        </g>
        <path className={styles.mute} d="M8 38 35 9" pathLength={1} stroke="#ffb865" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
