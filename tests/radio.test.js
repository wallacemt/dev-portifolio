import { describe, test, expect } from "bun:test";
import { defaultDock, dropAt, nudge } from "../src/components/Visitor/Radio/dock";
import { fullTrackUrl } from "../src/components/Visitor/Radio/credit";
import { isLate, nextCheckMs, retryMs, shortCount } from "../src/components/Visitor/Radio/tuner";
import { BAND, dialAt, STATION, settle, sweep } from "../src/components/Visitor/Radio/station";
import { clockOf, creditOf, newTrackSchema, secondsOf, trackSchema } from "../src/lib/validations/radio";

test("o crédito procura título e artista no YouTube Music", () => {
  expect(fullTrackUrl({ title: "Méditation (Thaïs)", artist: "Massenet" })).toBe("https://music.youtube.com/search?q=M%C3%A9ditation%20(Tha%C3%AFs)%20Massenet");
});

test("pergunta de novo na troca de música, sem insistir", () => {
  expect(nextCheckMs({ onAir: true, endsIn: 30 })).toBe(30_300);
  expect(nextCheckMs({ onAir: true, endsIn: 0 })).toBe(2000);
  expect(nextCheckMs({ onAir: true, endsIn: 90 }, true)).toBe(20_000);
  expect(nextCheckMs({ onAir: true, endsIn: 5 }, true)).toBe(5300);
  expect(nextCheckMs({ onAir: false })).toBe(60_000);
  expect(nextCheckMs(null)).toBe(60_000);
});

test("sinal perdido volta cada vez com mais calma, e atraso grande pede nova sintonia", () => {
  expect([0, 1, 2, 9].map(retryMs)).toEqual([1000, 2000, 4000, 30_000]);
  expect(isLate(60_000, 58)).toBe(false);
  expect(isLate(60_000, 30)).toBe(true);
});

test("muitos ouvintes cabem no visor", () => {
  const plain = (count, language) => shortCount(count, language).replace(/\s/g, " ");
  expect([1, 999, 9999, 12_345, 1_234_567].map((count) => plain(count, "pt-BR"))).toEqual(["1", "999", "9.999", "12,3 mil", "1,2 mi"]);
  for (const language of ["pt-BR", "en", "es", "fr", "it", "ja", "ko", "zh"]) {
    for (const count of [500, 9999, 99_999, 999_999, 99_999_999]) expect(plain(count, language).length).toBeLessThanOrEqual(9);
  }
});

describe("lugar do tocador", () => {
  test("cola no lado mais perto e guarda a altura", () => {
    expect(dropAt(200, 1000, 820, 1180)).toMatchObject({ side: "left", hidden: false });
    expect(dropAt(700, 0, 820, 1180)).toEqual({ side: "right", y: 0, hidden: false });
    expect(dropAt(700, 5000, 820, 1180).y).toBe(1);
  });
  test("empurrado para fora da tela, se esconde", () => {
    expect(dropAt(819, 500, 820, 1180).hidden).toBe(true);
    expect(dropAt(2, 500, 820, 1180).hidden).toBe(true);
    expect(dropAt(796, 500, 820, 1180).hidden).toBe(false);
  });
  test("as setas movem sem sair da tela", () => {
    const dock = defaultDock(true);
    expect(nudge(dock, "ArrowDown").y).toBe(1);
    expect(nudge(dock, "ArrowUp").y).toBeCloseTo(0.9);
    expect(nudge(dock, "ArrowLeft").side).toBe("left");
    expect(nudge(dock, "Enter")).toBeNull();
  });
});

describe("música nova no admin", () => {
  test("lê o crédito do nome do arquivo", () => {
    expect(creditOf("Rachel Reis, Céu - Brasa.mp3")).toEqual({ artist: "Rachel Reis, Céu", title: "Brasa" });
    expect(creditOf("Moanin'.flac")).toEqual({ artist: "", title: "Moanin'" });
  });
  test("entende minutos e segundos", () => {
    expect([secondsOf("1:05"), secondsOf("42"), secondsOf(""), secondsOf("meio")]).toEqual([65, 42, undefined, undefined]);
    expect(clockOf(65)).toBe("1:05");
  });
  test("exige arquivo só para música nova", () => {
    const form = { title: "Brasa", artist: "Rachel Reis", start: "", file: null };
    expect(trackSchema.safeParse(form).success).toBe(true);
    expect(newTrackSchema.safeParse(form).success).toBe(false);
    const file = new File(["x"], "a.mp3");
    expect(newTrackSchema.safeParse({ ...form, file }).success).toBe(true);
    expect(newTrackSchema.safeParse({ ...form, file, start: "abc" }).success).toBe(false);
  });
});

describe("sintonia", () => {
  test("a busca parte da estação, corre o mostrador e não sai dele", () => {
    expect(sweep(0)).toBe(STATION.mhz);
    for (let s = 0; s < 20; s += 0.05) {
      expect(sweep(s)).toBeGreaterThanOrEqual(BAND.from);
      expect(sweep(s)).toBeLessThanOrEqual(BAND.to);
    }
  });
  test("ao achar, para na estação sem dar salto", () => {
    expect(settle(98, 0)).toBeCloseTo(98);
    expect(settle(98, 5)).toBe(STATION.mhz);
    expect(Math.abs(settle(104, 1.19) - STATION.mhz)).toBeLessThan(0.2);
  });
  test("o mostrador vai de ponta a ponta", () => {
    expect(dialAt(BAND.from)).toBe(0);
    expect(dialAt(BAND.to)).toBe(100);
  });
});
