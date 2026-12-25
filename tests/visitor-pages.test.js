import { describe, expect, it } from "bun:test";
import { relatedProjects } from "../src/components/Visitor/OwnerServices/related-projects";
import { radii, step } from "../src/components/Visitor/Skills/skill-physics";
import { byYear, lengthOf } from "../src/components/Visitor/Timeline/steps";
import { rubber, springStep } from "../src/lib/elastic";

describe("projetos de cada serviço", () => {
  const project = (id, techs, activate = true) => ({ id, activate, previewImage: "x", techs: { content: techs } });
  const services = [
    { id: "1", sId: "mobile-app", category: "mobile" }, { id: "2", sId: "devops-setup", category: "devops" },
    { id: "3", sId: "frontend-dev", category: "frontend" }, { id: "4", sId: "fullstack-app", category: "fullstack" },
  ];
  const ids = (list, map) => map.get(list).map(({ id }) => id);
  it("liga pelo que o projeto usa e ignora os despublicados", () => {
    const map = relatedProjects(services, [project("app", ["Flutter"]), project("oculto", ["Flutter"], false), project("site", ["React", "CSS"]), project("web", ["React", "Express", "Docker"]), project("infra", ["AWS", "Docker"])]);
    expect(ids("1", map)).toEqual(["app"]);
    expect(ids("2", map)).toEqual(["infra"]);
    expect(ids("3", map)[0]).toBe("site");
    expect(ids("4", map)).toEqual(["web"]);
  });
  it("não inventa relação", () => expect(ids("1", relatedProjects(services, [project("site", ["React"])]))).toEqual([]));
});

describe("salão das habilidades", () => {
  it("os discos assentam dentro das paredes, sem se atravessar", () => {
    const [width, height] = [500, 400];
    const discs = radii(Array.from({ length: 30 }, (_, i) => i % 9), width, height).map((r, i) => {
      const x = r + ((i * 137.5) % (width - r * 2));
      const y = -r - Math.floor(i / 5) * 85;
      return { x, y, px: x, py: y, r };
    });
    for (let i = 0; i < 1500; i++) step(discs, width, height, 1 / 120);
    for (const { x, y, r } of discs) {
      expect(x).toBeGreaterThanOrEqual(r - 1);
      expect(x).toBeLessThanOrEqual(width - r + 1);
      expect(y).toBeLessThanOrEqual(height - r + 1);
    }
    for (const a of discs) for (const b of discs) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.r + b.r) * 0.85);
  });
});

describe("elástico", () => {
  it("resiste mais quanto mais longe e volta ao repouso", () => {
    expect(rubber(0, 0)).toEqual({ x: 0, y: 0 });
    expect(rubber(20, 0).x).toBeGreaterThan(17);
    expect(rubber(5000, 0).x).toBeLessThanOrEqual(150);
    let spring = { ...rubber(200, 100), vx: 0, vy: 0 };
    for (let i = 0; i < 240; i++) spring = springStep(spring, 1 / 60);
    expect(Math.hypot(spring.x, spring.y)).toBeLessThan(0.5);
  });
});

describe("linha do tempo", () => {
  const at = (id, start, end) => ({ id, start, end });
  it("põe o que está em andamento no ano atual, do mais novo ao mais antigo", () => {
    const years = byYear([at("a", "2023-01", "2024-06"), at("b", "2025-04", null), at("c", "2026-01", "2026-06")], "2026-12");
    expect(years.map(({ year, steps }) => [year, steps.map(({ id }) => id)])).toEqual([["2026", ["b", "c"]], ["2024", ["a"]]]);
  });
  it("conta o primeiro e o último mês", () => expect(lengthOf(at("a", "2025-09", null), "2026-12")).toBe(16));
});
