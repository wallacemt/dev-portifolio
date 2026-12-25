import { test, expect } from "bun:test";
import { placeOnLine, SAG } from "../src/components/Visitor/Reviews/use-moving-line";

const WIDTH = 1000;
const CARD = 200;
const COUNT = 6;
const GAP = 240;

test("os folhetos ficam igualmente espaçados e a volta acontece fora da tela", () => {
  for (const offset of [0, -37, -5000, 812]) {
    const xs = Array.from({ length: COUNT }, (_, i) => placeOnLine(i, offset, GAP, COUNT, WIDTH, CARD).x).sort((a, b) => a - b);
    expect(xs[0]).toBeGreaterThanOrEqual(-CARD);
    expect(xs.at(-1)).toBeLessThan(GAP * COUNT - CARD);
    for (let i = 1; i < COUNT; i++) expect(xs[i] - xs[i - 1]).toBeCloseTo(GAP);
  }
});

test("no meio da tela o folheto pende do ponto mais baixo da corda, sem inclinar", () => {
  const { y, tilt } = placeOnLine(0, (WIDTH - CARD) / 2, GAP, COUNT, WIDTH, CARD);
  expect(y).toBeCloseTo(SAG);
  expect(tilt).toBeCloseTo(0);
});
