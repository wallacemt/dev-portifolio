import { expect, test } from "bun:test";
import { formatRange, limitsError, limitsToRanges, rangesToLimits, replyLinks } from "../src/lib/leads";

const lead = { name: "Ana Souza", email: "ana+x@acme.com", phone: null, language: "pt", preferredChannel: null };

test("resposta usa o canal preferido e o código do país certo", () => {
  expect(replyLinks(lead).map((link) => link.channel)).toEqual(["email"]);
  expect(replyLinks(lead)[0].href).toStartWith("mailto:ana%2Bx%40acme.com?subject=");
  const br = replyLinks({ ...lead, phone: "(71) 99999-8888", preferredChannel: "whatsapp" });
  expect(br.map((link) => link.channel)).toEqual(["whatsapp", "email"]);
  expect(br[0].href).toStartWith("https://wa.me/5571999998888?");
  expect(replyLinks({ ...lead, phone: "+1 415 555 0100", language: "en" })[1].href).toBe("https://wa.me/14155550100?text=Hi%20Ana%2C");
});

test("limites viram faixas contíguas e voltam iguais", () => {
  const ranges = limitsToRanges([2000, 6000, 15000]);
  expect(ranges.map(({ min, max }) => [min, max])).toEqual([[null, 2000], [2000, 6000], [6000, 15000], [15000, null]]);
  expect(rangesToLimits(ranges)).toEqual([2000, 6000, 15000]);
  expect(limitsError([2000, 6000, 15000])).toBe("");
  expect(limitsError([2000, 2000, 15000])).not.toBe("");
  expect(limitsError([Number.NaN, 2, 3])).not.toBe("");
  expect(formatRange(ranges[0], "BRL")).toMatch(/^Até R\$\s2\.000$/);
});
