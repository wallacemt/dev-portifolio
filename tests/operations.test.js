import { expect, test } from "bun:test";
import {
  containersSummary, countSituations, filterProjects, parseFilter, situationReasons, SITUATION_LABEL, sortBySituation, umamiDashboardUrl,
} from "../src/lib/operations";
import { projectFormSchema, projectToForm, projectToPayload } from "../src/lib/validations/project";

const operation = (status, title, extra = {}) => ({
  id: title, title, status, stackName: null, containers: [], alerts: [], health: "not_configured", missingContainers: [], ...extra,
});
const projects = [operation("online", "Álbum"), operation("unknown", "Blog"), operation("offline", "Zeta"), operation("degraded", "Critix", { stackName: "filmes" }), operation("offline", "Agenda")];

test("problemas primeiro e, na mesma situação, ordem do nome", () => {
  expect(sortBySituation(projects).map(({ title }) => title)).toEqual(["Agenda", "Zeta", "Critix", "Blog", "Álbum"]);
  expect(projects[0].title).toBe("Álbum");
});

test("contagem junta instável e fora do ar, sem misturar com sem leitura", () => {
  expect(countSituations(projects)).toEqual({ all: 5, problem: 3, unknown: 1, online: 1 });
  expect(SITUATION_LABEL.offline).not.toBe(SITUATION_LABEL.unknown);
});

test("filtro por situação e busca sem acento, por nome ou stack", () => {
  const titles = (filter, search) => filterProjects(projects, filter, search).map(({ title }) => title);
  expect(titles("problem", "")).toEqual(["Zeta", "Critix", "Agenda"]);
  expect(titles("unknown", "")).toEqual(["Blog"]);
  expect(titles("all", " album ")).toEqual(["Álbum"]);
  expect(titles("all", "filmes")).toEqual(["Critix"]);
  expect(titles("online", "zeta")).toEqual([]);
  expect(parseFilter("problem")).toBe("problem");
  expect(parseFilter("xyz")).toBe("all");
});

test("containers: ausente entra no total e Portainer sem leitura não vira zero", () => {
  const containers = [{ names: ["api"], stackName: null, state: "running" }, { names: ["db"], stackName: null, state: "stopped" }];
  const offline = operation("offline", "A", { containers, missingContainers: ["worker"] });
  expect(containersSummary(offline, true)).toBe("1 de 3 containers rodando");
  expect(containersSummary(offline, false)).toBe("Containers sem leitura");
  expect(containersSummary(operation("unknown", "B", { stackName: "b" }), true)).toBe("Nenhum container ligado");
  expect(situationReasons(offline, true)).toEqual(["Container esperado não encontrado: worker.", "db: parado."]);
  expect(situationReasons(operation("unknown", "B"), false)).toEqual(["O Portainer não foi lido.", "Não há endereço de verificação."]);
  expect(situationReasons(operation("online", "C", { health: "passing" }), false)).toEqual(["O endereço de verificação respondeu."]);
});

test("sem stack, containers nem endereço: diz que falta configurar", () => {
  const blank = operation("unknown", "B");
  expect(containersSummary(blank, true)).toBe("Sem monitoramento configurado");
  expect(situationReasons(blank, true)).toContain("Informe a stack ou o endereço de verificação em Editar projeto.");
  expect(containersSummary(blank, false)).toBe("Containers sem leitura");
  expect(situationReasons(operation("unknown", "C", { health: "failing" }), true)).toEqual(["Nenhum container ligado a este projeto.", "O endereço de verificação não respondeu."]);
});

test("link do Umami só existe com o script configurado", () => {
  const snippet = '<script defer src="https://stats.example.com/umami/script.js" data-website-id="abc"></script>';
  expect(umamiDashboardUrl(snippet, "abc")).toBe("https://stats.example.com/umami/websites/abc");
  expect(umamiDashboardUrl(null, "abc")).toBeNull();
  expect(umamiDashboardUrl(snippet, null)).toBeNull();
});

test("campos de operação: apagados vão vazios e o endereço segue a regra da API", () => {
  const saved = { title: "Critix", description: "Plataforma de filmes.", techs: ["react"], previewImage: "https://x.com/a.png", logoUrl: null, screenshots: [], deployment: null, frontend: null, backend: null, videos: [], stackName: null, healthUrl: null };
  const form = projectToForm(saved);
  expect(projectToPayload(projectFormSchema.parse(form))).toMatchObject({ stackName: "", containerNames: [], healthUrl: "" });
  expect(projectFormSchema.parse({ ...form, stackName: " filmes ", healthUrl: "http://critix.com/status" })).toMatchObject({ stackName: "filmes", healthUrl: "http://critix.com/status" });
  for (const healthUrl of ["critix.com", "ftp://critix.com", "https://user:senha@critix.com"]) {
    expect(projectFormSchema.safeParse({ ...form, healthUrl }).success).toBe(false);
  }
  expect(projectFormSchema.safeParse({ ...form, containerNames: [" "] }).success).toBe(false);
});
