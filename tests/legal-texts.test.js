import { expect, test } from "bun:test";
import { LEGAL_SECTION_IDS, legalTexts } from "../src/lib/legal-texts";
import { legalLinkLabel } from "../src/lib/legal-links";

const languages = ["pt", "en", "es", "fr", "it", "ja", "ko", "zh"];

function shape(section) {
  return section.blocks.map((block) => ({
    kind: block.kind,
    count: "items" in block ? block.items.length : 0,
  }));
}

function strings(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

test("os oito idiomas mantêm o conteúdo e a estrutura legal completos", () => {
  const portuguese = legalTexts("pt");
  expect(portuguese.sections.map(({ id }) => id)).toEqual(LEGAL_SECTION_IDS);

  for (const language of languages) {
    const text = legalTexts(language);
    expect(text.sections.map(({ id }) => id)).toEqual(LEGAL_SECTION_IDS);
    expect(text.sections.map(shape)).toEqual(portuguese.sections.map(shape));
    expect(text.sections[0].id).toBe("controller");
    expect(text.sections.some(({ id }) => id === "contact")).toBe(true);
    expect(text.sections.some(({ id }) => id === "reviews")).toBe(true);
    expect(legalLinkLabel(language).trim().length).toBeGreaterThan(0);

    for (const value of strings(text)) {
      expect(value.trim().length).toBeGreaterThan(0);
      expect(value).not.toMatch(/[{}]/);
      expect(value).not.toContain("—");
    }
  }
});

test("idioma desconhecido usa inglês", () => {
  expect(legalTexts("xx")).toEqual(legalTexts("en"));
  expect(legalLinkLabel("xx")).toBe(legalLinkLabel("en"));
});
