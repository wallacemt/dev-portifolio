import { describe, expect, test } from "bun:test";
import { initialLoad, readLoad, reduceLoad } from "../src/components/Owner/load-state";

const source = async () => ["Música"];

describe("leitura de dados do painel", () => {
  test("exibe carregamento inicial e registra a hora da primeira leitura", () => {
    const initial = initialLoad(source);
    expect(readLoad(initial, source)).toEqual({
      data: null, error: "", loading: true, refreshing: false, updatedAt: null,
    });
    const pending = reduceLoad(initial, { type: "start", source, request: 1 });
    const read = reduceLoad(pending, { type: "success", request: 1, data: [], at: 100 });
    expect(readLoad(read, source)).toEqual({
      data: [], error: "", loading: false, refreshing: false, updatedAt: 100,
    });
  });

  test("preserva dados e horário em uma falha e os troca no próximo sucesso", () => {
    const initial = reduceLoad(initialLoad(source), { type: "start", source, request: 1 });
    const read = reduceLoad(initial, { type: "success", request: 1, data: ["Música"], at: 100 });
    const pending = reduceLoad(read, { type: "start", source, request: 2 });
    expect(readLoad(pending, source)).toMatchObject({
      data: ["Música"], error: "", loading: false, refreshing: true, updatedAt: 100,
    });
    const failed = reduceLoad(pending, { type: "failure", request: 2, error: "Falhou" });
    expect(readLoad(failed, source)).toMatchObject({
      data: ["Música"], error: "Falhou", refreshing: false, updatedAt: 100,
    });
    const retry = reduceLoad(failed, { type: "start", source, request: 3 });
    expect(readLoad(retry, source).error).toBe("");
    const updated = reduceLoad(retry, { type: "success", request: 3, data: ["Livros"], at: 300 });
    expect(readLoad(updated, source)).toMatchObject({
      data: ["Livros"], error: "", refreshing: false, updatedAt: 300,
    });
  });

  test("ignora sucesso e erro atrasados de leituras anteriores", () => {
    const first = reduceLoad(initialLoad(source), { type: "start", source, request: 1 });
    const latest = reduceLoad(first, { type: "start", source, request: 2 });
    expect(reduceLoad(latest, { type: "success", request: 1, data: ["Antigo"], at: 100 })).toBe(latest);
    const read = reduceLoad(latest, { type: "success", request: 2, data: ["Atual"], at: 200 });
    expect(reduceLoad(read, { type: "failure", request: 1, error: "Atrasado" })).toBe(read);
  });

  test("ao trocar a fonte, limpa os dados da anterior e aceita só a leitura atual", () => {
    const started = reduceLoad(initialLoad(source), { type: "start", source, request: 1 });
    const read = reduceLoad(started, { type: "success", request: 1, data: ["Música"], at: 100 });
    const next = async () => ["Livros"];
    expect(readLoad(read, next)).toMatchObject({ data: null, loading: true, updatedAt: null });
    const pending = reduceLoad(read, { type: "start", source: next, request: 2 });
    expect(reduceLoad(pending, { type: "success", request: 1, data: ["Música"], at: 200 })).toBe(pending);
    expect(reduceLoad(pending, { type: "setData", source, data: ["Música"] })).toBe(pending);
  });

  test("aceita atualização local por função e preserva a hora da leitura", () => {
    const started = reduceLoad(initialLoad(source), { type: "start", source, request: 1 });
    const read = reduceLoad(started, { type: "success", request: 1, data: ["Música"], at: 100 });
    const edited = reduceLoad(read, { type: "setData", source, data: (data) => [...data, "Livros"] });
    expect(readLoad(edited, source)).toMatchObject({ data: ["Música", "Livros"], updatedAt: 100 });
  });
});
