import { test, expect } from "bun:test";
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
