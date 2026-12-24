import { describe, expect, test } from "bun:test";
import { journeyScore, journeySteps } from "../src/components/Visitor/Landing/journey";
import { monthLabel } from "../src/lib/months";

const job = (id, start, end = null) => ({ id, type: "job", title: id, subtitle: "Acme", start, end, description: "", highlights: [] });
const course = (id, initialDate, endDate, concluded = true) => ({ id, title: id, institution: "Escola ", workload: 80, initialDate, endDate, concluded, description: "", certificationUrl: null });

describe("journey", () => {
  test("mixes work and study, newest first, and keeps ongoing steps open", () => {
    const steps = journeySteps(
      [job("dev", "2025-09")],
      [course("tech", "2023-06-01T03:00:00.000Z", "2025-08-01T03:00:00.000Z"), course("degree", "2025-10-01T03:00:00.000Z", "2026-08-01T03:00:00.000Z", false)],
      () => "Emprego",
    );
    expect(steps.map(({ id }) => id)).toEqual(["degree", "dev", "tech"]);
    expect(steps[0].end).toBeNull();
    expect(steps[2]).toMatchObject({ place: "Escola", hours: 80, logo: null, start: "2023-06", end: "2025-08" });
  });

  test("never drops work when there are too many courses", () => {
    const courses = Array.from({ length: 12 }, (_, i) => course(`c${i}`, `2025-0${(i % 9) + 1}-01`, "2025-12-01"));
    const steps = journeySteps([job("old", "2015-01", "2016-01")], courses, () => "Emprego");
    expect(steps).toHaveLength(8);
    expect(steps.some(({ id }) => id === "old")).toBe(true);
  });

  test("places notes in proportion to time", () => {
    const { notes, years } = journeyScore([job("now", "2025-01"), job("first", "2024-01", "2024-06")], "2025-12");
    expect(notes[0]).toEqual({ from: 50, length: 50 });
    expect(notes[1]).toEqual({ from: 0, length: 25 });
    expect(years).toEqual([{ year: 2024, at: 0 }, { year: 2025, at: 50 }]);
  });

  test("a single step that starts this month fills the score", () => {
    expect(journeyScore([job("only", "2026-12")], "2026-12").notes).toEqual([{ from: 0, length: 100 }]);
  });

  test("month labels do not slip to the previous month", () => {
    expect(monthLabel("2026-12-01T00:00:00.000Z", "en-US")).toBe("Dec 2026");
  });
});
