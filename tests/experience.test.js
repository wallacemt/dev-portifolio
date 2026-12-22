import { expect, test } from "bun:test";
import { experienceSchema, experienceToForm, experienceToPayload, formatPeriod } from "../src/lib/validations/experience";

const form = { ...experienceToForm(), role: "Dev", org: "Acme", start: "2025-09", description: "Descrição longa" };
const errorsOf = (data) => experienceSchema.safeParse(data).error?.issues.map((issue) => issue.path[0]) ?? [];

test("regras de datas e de organização seguem o backend", () => {
  expect(errorsOf(form)).toEqual([]);
  expect(errorsOf({ ...form, org: "" })).toEqual(["org"]);
  expect(errorsOf({ ...form, org: "", type: "project" })).toEqual([]);
  expect(errorsOf({ ...form, current: false })).toEqual(["end"]);
  expect(errorsOf({ ...form, current: false, end: "2025-08" })).toEqual(["end"]);
  expect(errorsOf({ ...form, orgUrl: "javascript:alert(1)" })).toEqual(["orgUrl"]);
});

test("payload limpa campos vazios e a data de fim quando é atual", () => {
  const payload = experienceToPayload({ ...form, end: "2026-01" });
  expect(payload).toMatchObject({ end: null, orgUrl: null, projectId: null, modality: null });
  expect("current" in payload).toBe(false);
  expect(formatPeriod("2025-09", null)).toMatch(/2025 – atual$/);
});
