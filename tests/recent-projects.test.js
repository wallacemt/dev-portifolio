import { expect, test } from "bun:test";
import { byRecency, isFresh } from "../src/utilis/project-date";

const film = (id, createdAt, updatedAt) => ({ project: { id, createdAt }, updatedAt: updatedAt ? new Date(updatedAt) : null });

test("quem mudou por último vem primeiro; sem mudança, vale a criação", () => {
  const films = [film("antigo", "2025-01-01"), film("novo", "2026-05-01"), film("editado", "2024-01-01", "2026-06-01")];
  expect(films.sort(byRecency).map(({ project }) => project.id)).toEqual(["editado", "novo", "antigo"]);
});

test("destaque só para o que mudou nos últimos 30 dias", () => {
  const now = Date.parse("2026-07-01");
  expect(isFresh(film("a", "2026-06-30"), now)).toBe(false);
  expect(isFresh(film("b", "2024-01-01", "2026-06-10"), now)).toBe(true);
  expect(isFresh(film("c", "2024-01-01", "2026-05-10"), now)).toBe(false);
});
