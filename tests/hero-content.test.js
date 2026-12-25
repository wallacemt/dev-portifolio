import { describe, expect, it } from "bun:test";
import { latestProject } from "../src/components/Visitor/Hero/latest-project";
import { DRAWINGS_FALLBACK, labelDrawings } from "../src/services/drawings";

const project = (extra = {}) => ({ title: "Critix", previewImage: "capa", links: { content: { deployment: { url: "https://app.critix.com/" } } }, ...extra });

describe("tela do computador", () => {
  it("prefere a landing e a captura dela", () => {
    expect(latestProject([project({ landing: "https://www.critix.com/sobre/", landingImage: "captura" })])).toEqual({ title: "Critix", image: "captura", url: "https://www.critix.com/sobre/", address: "critix.com/sobre" });
  });
  it("sem landing, abre o app com a capa", () => {
    expect(latestProject([project({ landing: null, landingImage: "antiga" })])).toMatchObject({ image: "capa", url: "https://app.critix.com/", address: "app.critix.com" });
  });
  it("sem link válido, não inventa um", () => {
    expect(latestProject([project({ landing: "javascript:alert(1)", links: { content: { deployment: { url: "" } } } })])).toMatchObject({ url: null, address: "Critix" });
    expect(latestProject([])).toBeNull();
  });
});

describe("desenhos do Instagram", () => {
  it("usa a data como título quando a legenda não tem texto", () => {
    const base = { permalink: "p", image: "i", postedAt: "2025-08-10T01:00:00.000Z" };
    const [named, untitled] = labelDrawings([{ ...base, id: "a", title: "Jinbe" }, { ...base, id: "b", title: null }], DRAWINGS_FALLBACK, "pt");
    expect(named).toMatchObject({ title: "Jinbe", date: "9 de agosto de 2025" });
    expect(untitled).toMatchObject({ title: "Desenho de 9 de agosto de 2025", date: "" });
  });
});
