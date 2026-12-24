import type { CSSProperties, ReactNode } from "react";
import type { ReviewFigure } from "@/types/review";

/** Xilogravuras das capas de cordel: tinta preta com os cortes na cor do papel. */
const JANGADA = (
  <>
    <path d="M58 16 L62 16 L62 78 L58 78Z" />
    <path d="M64 14 C92 34 100 56 98 72 L64 72Z" />
    <path d="M55 26 C40 42 30 58 30 72 L55 72Z" />
    <path d="M18 80 L104 80 L94 92 L30 92Z" />
    <path className="cut" d="M68 62H94M68 52H92M68 42H86M68 32H78M36 64H52M42 54H52M48 44H52M30 86H96" />
    <path className="ink" d="M4 102q9-8 18 0t18 0 18 0 18 0 18 0 18 0M14 112q9-8 18 0t18 0 18 0 18 0 18 0" />
  </>
);
const SUN = (
  <>
    {Array.from({ length: 14 }, (_, i) => (
      <path key={i} d={i % 2 ? "M56 30 L60 4 L64 30Z" : "M57 30 L60 14 L63 30Z"} transform={`rotate(${(i * 360) / 14} 60 60)`} />
    ))}
    <circle cx="60" cy="60" r="27" />
    <path className="cut" d="M47 54q5-6 10 0M63 54q5-6 10 0M60 56v10l-4 2M49 73q11 9 22 0M39 62h5M76 62h5" />
  </>
);
const CACTUS = (
  <>
    <path d="M51 106V22a9 9 0 0 1 18 0V106Z" />
    <path d="M51 78H38A14 14 0 0 1 24 64V46a7 7 0 0 1 14 0V62a3 3 0 0 0 3 3H51Z" />
    <path d="M69 66H80a3 3 0 0 0 3-3V38a7 7 0 0 1 14 0V64A14 14 0 0 1 83 79H69Z" />
    <path d="M6 106H114V112H6Z" />
    <path className="cut" d="M57 24V102M63 24V102M31 48V62M90 40V62" />
    <circle cx="60" cy="9" r="5" />
    <path className="ink" d="M14 30q6-6 10 0q4-6 10 0M88 18q6-6 10 0q4-6 10 0" />
  </>
);
const DRAWN: Partial<Record<ReviewFigure, ReactNode>> = { jangada: JANGADA, sol: SUN, cacto: CACTUS };
/** As outras vêm da folha pintada (4 por 3), nesta ordem. */
const SHEET: ReviewFigure[] = ["violino", "gato", "farol", "coqueiro", "peixe", "galo", "violao", "beijaflor", "cafe", "computador", "lua", "pipa"];

export function Woodcut({ figure }: { figure: ReviewFigure }) {
  const drawn = DRAWN[figure];
  if (drawn) return <svg className="woodcut" viewBox="0 0 120 116" aria-hidden="true">{drawn}</svg>;
  const cell = SHEET.indexOf(figure);
  return <span className="woodcut woodcut-sheet" aria-hidden="true" style={{ "--x": `${((cell % 4) / 3) * 100}%`, "--y": `${(Math.floor(cell / 4) / 2) * 100}%` } as CSSProperties} />;
}
