import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { errorTexts, guessLanguage } from "../src/lib/error-texts";
import { SITE_PAGES } from "../src/lib/seo-texts";
import { shortLink } from "../src/lib/short-links";
import { FREQUENCIES } from "../src/components/Visitor/Lost/frequencies";
import { BAND } from "../src/components/Visitor/Radio/station";

test("endereço curto aceita acento, maiúscula e barra no fim, e não captura o resto", () => {
  expect(shortLink("/radio")).toBe("/radio");
  expect(shortLink("/Janela/")).toBe("/window");
  expect(shortLink("/r%C3%A1dio")).toBe("/radio");
  expect(shortLink("/tv")).toBe("/videos");
  expect(shortLink("/privacidade")).toBe("/privacy");
  expect(shortLink("/termos")).toBe("/privacy");
  for (const path of ["/", "/radio/capa.jpg", "/owner", "/watch/pt", "/%E0%A4%A", "/constructor"]) expect(shortLink(path)).toBeNull();
});

test("toda página do site existe e tem estação própria no mostrador do 404", () => {
  for (const path of Object.values(SITE_PAGES)) expect(existsSync(`${import.meta.dir}/../src/app/(visitor)/watch/[language]${path}/page.tsx`)).toBe(true);
  expect(new Set(FREQUENCIES.map(({ mhz }) => mhz)).size).toBe(Object.keys(SITE_PAGES).length);
  for (const { mhz } of FREQUENCIES) expect(mhz).toBeWithin(BAND.from, BAND.to);
});

test("erro fala o idioma do endereço, depois o escolhido, depois o do navegador", () => {
  expect(guessLanguage("/watch/fr/x", "pt", "en")).toBe("fr");
  expect(guessLanguage("/x", "pt", "en")).toBe("pt");
  expect(guessLanguage("/x", undefined, "xx-YY,ko-KR;q=0.8")).toBe("ko");
  expect(guessLanguage("/x")).toBe("en");
  for (const language of ["pt", "en", "es", "fr", "it", "ja", "ko", "zh"]) expect(errorTexts(language).go).toContain("{page}");
});
