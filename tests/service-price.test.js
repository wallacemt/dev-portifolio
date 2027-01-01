import { expect, test } from "bun:test";
import { priceRange } from "../src/components/Visitor/Contact/contact-data";
import { servicesStructuredData } from "../src/lib/seo-utils";

// O Intl separa o símbolo com espaço inquebrável.
const plain = (price, language) => priceRange(price, language).replace(/\s/g, " ");
const reais = { min: 800, max: 2500, currency: "R$" };
const dolares = { min: 600, max: 1750, currency: "USD" };

test("o preço sai no formato do idioma, na moeda que a API mandou e sem centavos", () => {
  expect(plain(reais, "pt")).toBe("R$ 800 – R$ 2.500");
  expect(plain(dolares, "en")).toBe("$600 – $1,750");
  expect(plain(reais, "en")).toBe("R$800 – R$2,500");
  expect(plain(dolares, "es")).toBe("600 US$ – 1750 US$");
});

test("os dados estruturados levam a moeda do preço", () => {
  const offers = (price) => servicesStructuredData([{ id: "1", title: "Site", description: "Um site", price }], "en").itemListElement[0].item.offers;
  expect(offers(dolares)).toMatchObject({ lowPrice: 600, highPrice: 1750, priceCurrency: "USD" });
  expect(offers(reais)).toMatchObject({ lowPrice: 800, highPrice: 2500, priceCurrency: "BRL" });
});
