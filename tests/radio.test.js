import { describe, test, expect } from "bun:test";
import { TRACK_SETS } from "../src/components/Visitor/Hero/scene.config";
import { defaultDock, dropAt, nudge } from "../src/components/Visitor/Radio/dock";
import { fullTrackUrl, nextTracks, remember } from "../src/components/Visitor/Radio/queue";

const TRACKS = ["a", "b", "c", "d"];

test("cada rodada toca todas as faixas uma vez, sem repetir a que acabou de tocar", () => {
  for (let round = 0; round < 50; round++) {
    const queue = nextTracks(TRACKS, "b");
    expect([...queue].sort()).toEqual(TRACKS);
    expect(queue[0]).not.toBe("b");
  }
});

test("a primeira rodada também traz todas, e uma faixa só continua tocando", () => {
  expect([...nextTracks(TRACKS, null)].sort()).toEqual(TRACKS);
  expect(nextTracks(["a"], "a")).toEqual(["a"]);
});

test("o histórico traz a mais recente primeiro, sem repetir, e o link procura título e artista", () => {
  expect(remember(remember(remember([], "a"), "b"), "a")).toEqual(["a", "b"]);
  expect(fullTrackUrl({ title: "Méditation (Thaïs)", artist: "Massenet" })).toBe("https://music.youtube.com/search?q=M%C3%A9ditation%20(Tha%C3%AFs)%20Massenet");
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
  test("toda faixa tem o volume nivelado", () => {
    for (const { gain } of TRACK_SETS.flatMap((set) => Object.values(set))) {
      expect(gain).toBeGreaterThan(0);
      expect(gain).toBeLessThanOrEqual(1);
    }
  });
});
