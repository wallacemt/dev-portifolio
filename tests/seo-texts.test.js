import { expect, test } from "bun:test";
import { SITE_PAGES, seoTexts } from "../src/lib/seo-texts";

const LANGUAGES = ["pt", "en", "es", "fr", "it", "ja", "ko", "zh"];

test("cada página tem título e descrição próprios nos 8 idiomas, do tamanho que o buscador mostra", () => {
  const titles = new Set();
  for (const language of LANGUAGES) {
    const texts = seoTexts(language);
    // Ideogramas dizem o mesmo em menos caracteres.
    const [min, max] = ["ja", "ko", "zh"].includes(language) ? [12, 110] : [50, 170];
    for (const page of Object.keys(SITE_PAGES)) {
      const [title, description] = texts[page];
      expect(title.length).toBeWithin(1, 71);
      expect(description.length).toBeWithin(min, max + 1);
      titles.add(`${language}:${title}`);
    }
  }
  expect(titles.size).toBe(LANGUAGES.length * Object.keys(SITE_PAGES).length);
});
