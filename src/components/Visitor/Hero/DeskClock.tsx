import { CLOCK, place } from "./scene.config";
import styles from "./hero.module.css";

/** Segmentos de cada algarismo, na ordem: topo, topo direito, base direita, base, base esquerda, topo esquerdo, meio. */
const DIGITS = ["1111110", "0110000", "1101101", "1111001", "0110011", "1011011", "1011111", "1110000", "1111111", "1111011"];
const SEGMENTS = [
  "M4 2h16l-4 4H8Z", "M22 4v17l-4-3V8Z", "M22 25v17l-4-4V28Z", "M4 44h16l-4-4H8Z",
  "M2 25v17l4-4V28Z", "M2 4v17l4-3V8Z", "M5 23l3-2.5h8L19 23l-3 2.5H8Z",
];
const COLUMNS = [18, 48, 92, 122];

interface DeskClockProps {
  /** "21:47" */
  time: string;
  temperature: number | null;
  raining: boolean;
  /** Sem chuva: sol de dia, lua de noite. */
  daylight: boolean;
  /** Leitura completa: cidade, hora e tempo. */
  label: string;
  tip: string;
}

/** Relógio digital no parapeito, com a hora e o tempo reais de Salvador. O link credita a fonte do tempo. */
export function DeskClock({ time, temperature, raining, daylight, label, tip }: DeskClockProps) {
  return (
    <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className={styles.clock} style={place(CLOCK)} aria-label={label} data-tip={tip}>
      <svg viewBox="0 0 220 104" aria-hidden="true">
        <defs>
          <linearGradient id="clock-wood" x2="0" y2="1">
            <stop stopColor="#b8683a" />
            <stop offset=".12" stopColor="#8a4527" />
            <stop offset="1" stopColor="#4a2017" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="101" rx="106" ry="4" fill="#0a031a" opacity=".55" />
        <path d="M22 94h22l-4 8H26ZM176 94h22l-4 8h-14Z" fill="#2c120d" />
        <rect x="2" y="4" width="216" height="93" rx="17" fill="url(#clock-wood)" />
        <rect x="3.5" y="5.5" width="213" height="90" rx="15.5" fill="none" stroke="#ffcf9a" strokeOpacity=".35" strokeWidth="1.5" />
        <rect x="13" y="15" width="194" height="71" rx="9" fill="#12060f" />
        <g transform="translate(0 27)" className={styles.digits}>
          {[...time.replace(":", "")].map((digit, i) => (
            <g key={i} transform={`translate(${COLUMNS[i]} 0) skewX(-4)`}>
              {SEGMENTS.map((d, segment) => <path key={d} d={d} data-lit={DIGITS[Number(digit)][segment] === "1"} />)}
            </g>
          ))}
          <g className={styles.colon}><rect x="79" y="12" width="6" height="6" rx="1.5" /><rect x="78" y="30" width="6" height="6" rx="1.5" /></g>
        </g>
        <g className={styles.reading}>
          {raining ? (
            <path d="M164 42a7 7 0 0 1 1-14 10 10 0 0 1 19 2 6 6 0 0 1 0 12ZM167 46l-2 5M175 46l-2 5M183 46l-2 5" />
          ) : daylight ? (
            <path d="M177 27a7 7 0 1 1 0 14a7 7 0 1 1 0-14ZM177 20v2M177 46v2M163 34h2M189 34h2M167.5 24.5l1.4 1.4M185 42l1.4 1.4M186.5 24.5l-1.4 1.4M169 42l-1.4 1.4" />
          ) : (
            <path d="M184 40a11 11 0 1 1-9-16 9 9 0 0 0 9 16Z" />
          )}
          {temperature !== null && <text x="177" y="75" textAnchor="middle">{temperature}°</text>}
        </g>
        <path d="M20 17h70L62 84H20Z" fill="#fff" opacity=".045" />
      </svg>
    </a>
  );
}
