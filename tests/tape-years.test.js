import { expect, test } from "bun:test";
import { tapeDate, tapesByYear } from "../src/components/Visitor/Videos/tape-years";

const video = (id, publishedAt) => ({ id, publishedAt });

test("separa as fitas por ano, da mais nova para a mais antiga, sem perder o canal da TV", () => {
  const years = tapesByYear([video("velha", "2023-01-16T12:00:00Z"), video("nova", "2026-12-23T22:00:00Z"), video("meio", "2026-04-02T12:00:00Z")]);
  expect(years.map(({ year }) => year)).toEqual(["2026", "2023"]);
  expect(years[0].tapes.map(({ video: { id }, channel }) => [id, channel])).toEqual([["nova", 1], ["meio", 2]]);
});

test("a virada do ano segue o horário de Salvador", () => {
  expect(tapesByYear([video("reveillon", "2026-01-01T01:00:00Z")])[0].year).toBe("2025");
  expect(tapeDate("2026-01-01T01:00:00Z", "pt")).toContain("31");
});
