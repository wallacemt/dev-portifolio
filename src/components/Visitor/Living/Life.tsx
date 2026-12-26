"use client";
import type { CSSProperties } from "react";
import { useSettled } from "@/hooks/use-settled";
import "./life.css";

type Sheet = "praia" | "rua" | "barcos";

/** Alguém ou algo na pintura. Posições em % da arte: `x` é o meio e `y`, onde os pés tocam o chão. */
interface Figure {
  sheet: Sheet;
  /** Casa da folha (4 por 2), da esquerda para a direita, de cima para baixo. */
  cell: number;
  x: number;
  y: number;
  /** Largura da casa, em % da largura da arte. */
  size: number;
  /** `walk` passeia por `span` % da arte; `fly` bate as asas (casas 4 a 7) e cruza o céu. */
  move?: "walk" | "sway" | "sail" | "fly";
  span?: number;
  seconds?: number;
  flip?: boolean;
}

function Extras({ figures, className }: { figures: Figure[]; className: string }) {
  const settled = useSettled();
  if (!settled) return null;
  return (
    <span className={`life ${className}`} aria-hidden="true">
      {figures.map(({ sheet, cell, x, y, size, move, span = 0, seconds = 40, flip }, index) => (
        <span
          key={`${sheet}${cell}${x}`}
          className="life-one"
          data-move={move}
          style={{ left: `${x}%`, bottom: `${100 - y}%`, width: `${size}%`, "--span": `${(span / size) * 100}%`, "--time": `${seconds}s`, "--late": `${-index * 7.3}s` } as CSSProperties}
        >
          <i
            style={{
              backgroundImage: `url(/life/${sheet}.webp)`,
              backgroundPosition: `${((cell % 4) / 3) * 100}% ${cell > 3 ? 100 : 0}%`,
              scale: flip ? "-1 1" : undefined,
            }}
          />
        </span>
      ))}
    </span>
  );
}

const BOATS: Figure[] = [
  { sheet: "barcos", cell: 0, x: 16, y: 73.5, size: 5, move: "sail", span: 9, seconds: 150 },
  { sheet: "barcos", cell: 1, x: 34, y: 67.2, size: 3, move: "sail", span: -7, seconds: 190 },
];
const GULLS: Figure[] = [
  { sheet: "barcos", cell: 4, x: -4, y: 40, size: 2.6, move: "fly", span: 112, seconds: 46 },
  { sheet: "barcos", cell: 4, x: -7, y: 44, size: 1.9, move: "fly", span: 112, seconds: 46 },
];
const BATHERS: Figure[] = [
  { sheet: "barcos", cell: 3, x: 54.8, y: 71, size: 2, move: "sway", seconds: 3.4 },
  { sheet: "praia", cell: 3, x: 52.5, y: 82.5, size: 3, move: "sway", seconds: 5 },
  { sheet: "praia", cell: 2, x: 44.5, y: 86.8, size: 3.4, move: "walk", span: 4, seconds: 60 },
  { sheet: "praia", cell: 5, x: 38.5, y: 89.5, size: 3.8, move: "walk", span: 3, seconds: 48 },
  { sheet: "praia", cell: 7, x: 36.5, y: 93.5, size: 5 },
  { sheet: "praia", cell: 0, x: 29.5, y: 97.5, size: 5 },
];

/** A orla: gente na areia de tarde; com chuva ou de madrugada ficam só os barcos. */
export const ShoreLife = ({ quiet }: { quiet?: boolean }) => (
  <Extras className={quiet ? "life-quiet" : "life-shore"} figures={quiet ? BOATS : [...BOATS, ...GULLS, ...BATHERS]} />
);

/** A ladeira à noite. A arte do celular é outra, com o chão em outra altura. */
const STREET: Record<"wide" | "tall", { dry: Figure[]; wet: Figure[] }> = {
  wide: {
    dry: [
      { sheet: "rua", cell: 0, x: 33.5, y: 75.5, size: 6.2, move: "walk", span: 2.5, seconds: 80 },
      { sheet: "rua", cell: 2, x: 21, y: 78.5, size: 8 },
      { sheet: "rua", cell: 5, x: 14.5, y: 85, size: 5.4 },
    ],
    wet: [{ sheet: "rua", cell: 7, x: 33.5, y: 75.5, size: 6.2, move: "walk", span: 2.5, seconds: 70 }],
  },
  tall: {
    dry: [
      { sheet: "rua", cell: 0, x: 47, y: 48.2, size: 9.5, move: "walk", span: 3, seconds: 80 },
      { sheet: "rua", cell: 2, x: 27, y: 50, size: 12 },
      { sheet: "rua", cell: 5, x: 19, y: 54.5, size: 8.5 },
    ],
    wet: [{ sheet: "rua", cell: 7, x: 47, y: 48.2, size: 9.5, move: "walk", span: 3, seconds: 70 }],
  },
};
export const StreetLife = ({ raining }: { raining: boolean }) => (
  <>
    <Extras className="life-street life-wide" figures={STREET.wide[raining ? "wet" : "dry"]} />
    <Extras className="life-street life-tall" figures={STREET.tall[raining ? "wet" : "dry"]} />
  </>
);
