import { afterEach, expect, test } from "bun:test";
import { carrySeen, isSeen, noticeHref, readSeen, relativeDate, sortBySeverity, writeSeen } from "../src/lib/notifications";

const notice = (type, count, date = "2026-03-10T12:00:00.000Z", extra = {}) => ({
  id: `${type}:${date}:${count}`, type, count, date, severity: "info", title: type, href: "/owner/leads", ...extra,
});

afterEach(() => { delete globalThis.localStorage; });

test("visto volta a ser novo quando chega algo, não quando o grupo só encolhe", () => {
  const seen = [notice("new_leads", 3).id];
  expect(isSeen(notice("new_leads", 3), seen)).toBe(true);
  expect(isSeen(notice("new_leads", 4, "2026-03-11T12:00:00.000Z"), seen)).toBe(false);
  expect(isSeen(notice("new_leads", 3, "2026-03-11T12:00:00.000Z"), seen)).toBe(false);
  expect(isSeen(notice("new_leads", 4), seen)).toBe(false);
  expect(isSeen(notice("new_leads", 2, "2026-03-09T12:00:00.000Z"), seen)).toBe(true);
  expect(isSeen(notice("pending_reviews", 3), seen)).toBe(false);
});

test("guarda só os ids da lista atual", () => {
  const smaller = notice("new_leads", 2);
  const seen = [notice("new_leads", 3).id, notice("failed_translations", 1).id, "lixo"];
  expect(carrySeen([smaller, notice("pending_reviews", 1)], seen)).toEqual([smaller.id]);
});

test("armazenamento ausente ou corrompido vale como nada visto", () => {
  expect(readSeen()).toEqual([]);
  expect(() => writeSeen(["a"])).not.toThrow();
  for (const stored of ["{", "null", '{"a":1}', '[1,"ok",null]']) {
    globalThis.localStorage = { getItem: () => stored };
    expect(readSeen()).toEqual(stored.startsWith("[") ? ["ok"] : []);
  }
});

test("gravidade primeiro e, na mesma, o mais recente", () => {
  const list = [
    notice("new_leads", 1),
    notice("failed_translations", 1, undefined, { severity: "error" }),
    notice("pricing_review_due", 1, undefined, { severity: "warning" }),
    notice("pending_reviews", 1, "2026-03-11T12:00:00.000Z"),
  ];
  expect(sortBySeverity(list).map(({ type }) => type)).toEqual(["failed_translations", "pricing_review_due", "pending_reviews", "new_leads"]);
});

test("certificações e preços abrem na aba certa", () => {
  expect(noticeHref(notice("overdue_certifications", 1, undefined, { href: "/owner/education" }))).toBe("/owner/education?tab=certificacoes");
  expect(noticeHref(notice("pricing_review_due", 1, undefined, { href: "/owner/account" }))).toBe("/owner/account?tab=orcamento");
  expect(noticeHref(notice("new_leads", 1))).toBe("/owner/leads");
});

test("data relativa", () => {
  const now = Date.parse("2026-03-10T12:00:00.000Z");
  expect(relativeDate("2026-03-10T11:59:30.000Z", now)).toBe("agora");
  expect(relativeDate("2026-03-10T12:05:00.000Z", now)).toBe("agora");
  expect(relativeDate("2026-03-10T11:55:00.000Z", now)).toBe("há 5 minutos");
  expect(relativeDate("2026-03-10T09:00:00.000Z", now)).toBe("há 3 horas");
  expect(relativeDate("2026-03-09T12:00:00.000Z", now)).toBe("ontem");
});
