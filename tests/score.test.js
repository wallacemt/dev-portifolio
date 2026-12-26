import { expect, test } from "bun:test";
import { BARS, heightOf, ledgers, nextNote, noteAt, OPENING, PAGE, pitchOf, STRING_NOTES } from "../src/components/Visitor/Hero/score";

test("tocar mais alto na folha escreve uma nota mais aguda", () => {
  expect(noteAt(0)).toBe(7);
  expect(noteAt(1)).toBe(-1);
  const heights = [0, 0.2, 0.4, 0.6, 0.8, 1].map(noteAt);
  expect(heights).toEqual([...heights].sort((a, b) => b - a));
});

test("toda nota que pode ser escrita tem som e cabe na folha", () => {
  const written = [...OPENING];
  while (written.length < 40) written.push(nextNote(written));
  for (const note of [...written, ...STRING_NOTES]) {
    expect(pitchOf(note)).toBeGreaterThan(0);
    expect(heightOf(note)).toBeGreaterThan(0);
    expect(heightOf(note)).toBeLessThan(PAGE.height);
  }
  expect(PAGE.first + PAGE.gap * (BARS - 1)).toBeLessThan(PAGE.width);
});

test("nota abaixo da pauta ganha os riscos extras", () => {
  expect(ledgers(4)).toEqual([]);
  expect(ledgers(-1)).toEqual([]);
  expect(ledgers(-5)).toEqual([-2, -4]);
});
