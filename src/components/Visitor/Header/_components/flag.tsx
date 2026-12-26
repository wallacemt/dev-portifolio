import type { ReactNode } from "react";

const star = (x: number, y: number, r: number, turn = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const angle = ((i * 36 - 90 + turn) * Math.PI) / 180;
    const reach = i % 2 ? r * 0.382 : r;
    return `${(x + Math.cos(angle) * reach).toFixed(2)},${(y + Math.sin(angle) * reach).toFixed(2)}`;
  }).join(" ");

const Bands = ({ colors, upright }: { colors: string[]; upright?: boolean }) =>
  colors.map((fill, i) => (upright ? <path key={i} fill={fill} d={`M${i * 8} 0h8v18h-8z`} /> : <path key={i} fill={fill} d={`M0 ${i * 6}h24v6H0z`} />));

/** Trigramas da bandeira coreana: 1 é traço inteiro, 0 é partido. */
const Trigram = ({ x, y, turn, lines }: { x: number; y: number; turn: number; lines: number[] }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} stroke="#000" strokeWidth=".75">
    {lines.map((whole, i) => <path key={i} d={whole ? `M-1.7 ${i - 1}h3.4` : `M-1.7 ${i - 1}h1.5m.4 0h1.5`} />)}
  </g>
);

/** Desenhadas à mão: o Windows não tem emoji de bandeira. */
const FLAGS: Record<string, ReactNode> = {
  pt: (
    <>
      <path fill="#009b3a" d="M0 0h24v18H0z" />
      <path fill="#fedf00" d="m12 2 9.6 7-9.6 7-9.6-7z" />
      <circle cx="12" cy="9" r="3.9" fill="#002776" />
      <path d="M8.3 8.1q4.2-.5 7.3 2.4" fill="none" stroke="#fff" strokeWidth=".8" />
    </>
  ),
  en: (
    <>
      <path fill="#fff" d="M0 0h24v18H0z" />
      <path stroke="#b22234" strokeWidth="1.385" d="M0 .69h24M0 3.46h24M0 6.23h24M0 9h24M0 11.77h24M0 14.54h24M0 17.31h24" />
      <path fill="#3c3b6e" d="M0 0h10.6v9.7H0z" />
      <path stroke="#fff" strokeWidth=".9" strokeLinecap="round" strokeDasharray="0 1.9" d="M1.5 1.6h8.2M2.4 3.2h6.4M1.5 4.8h8.2M2.4 6.4h6.4M1.5 8h8.2" />
    </>
  ),
  es: (
    <>
      <path fill="#aa151b" d="M0 0h24v18H0z" />
      <path fill="#f1bf00" d="M0 4.5h24v9H0z" />
      <path fill="#aa151b" d="M5.4 7h3.4v3a1.7 1.7 0 0 1-3.4 0zM5.8 5.6h2.6v.8H5.8z" />
      <path stroke="#fff" strokeWidth=".6" d="M4.6 7v4.6M9.6 7v4.6" />
    </>
  ),
  fr: <Bands upright colors={["#002654", "#fff", "#ce1126"]} />,
  it: <Bands upright colors={["#009246", "#fff", "#ce2b37"]} />,
  ja: (
    <>
      <path fill="#fff" d="M0 0h24v18H0z" />
      <circle cx="12" cy="9" r="5.2" fill="#bc002d" />
    </>
  ),
  ko: (
    <>
      <path fill="#fff" d="M0 0h24v18H0z" />
      <g transform="rotate(33.7 12 9)">
        <circle cx="12" cy="9" r="4.4" fill="#0047a0" />
        <path fill="#cd2e3a" d="M7.6 9a4.4 4.4 0 0 1 8.8 0 2.2 2.2 0 0 1-4.4 0 2.2 2.2 0 0 0-4.4 0z" />
      </g>
      <Trigram x={5} y={4.3} turn={-56.3} lines={[1, 1, 1]} />
      <Trigram x={19} y={4.3} turn={56.3} lines={[0, 1, 0]} />
      <Trigram x={5} y={13.7} turn={56.3} lines={[1, 0, 1]} />
      <Trigram x={19} y={13.7} turn={-56.3} lines={[0, 0, 0]} />
    </>
  ),
  zh: (
    <>
      <path fill="#ee1c25" d="M0 0h24v18H0z" />
      <g fill="#ff0">
        <polygon points={star(4.6, 5.2, 2.8)} />
        {[[9, 2, 20], [10.8, 4, 45], [10.8, 6.8, 0], [9, 8.8, 20]].map(([x, y, turn]) => <polygon key={y} points={star(x, y, 1, turn)} />)}
      </g>
    </>
  ),
};

/** Só o desenho: o nome do idioma fica em quem o usa. Idioma sem bandeira aparece pelo código. */
export const Flag = ({ code }: { code: string }) =>
  FLAGS[code] ? (
    <svg viewBox="0 0 24 18" className="flag" aria-hidden="true">{FLAGS[code]}</svg>
  ) : (
    <span aria-hidden="true">{code.toUpperCase()}</span>
  );
