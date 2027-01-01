import { htmlLang } from "@/lib/html-lang";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { OwnerResponse } from "@/types/owner";
import type { Services } from "@/types/services";
import type { HeroTexts } from "../Hero/scene-texts";
import type { LeadService } from "./LeadForm";

export const priceRange = ({ min, max, currency }: Services["price"], language: string) => {
  // A API manda o real como "R$", que o Intl não aceita como código.
  const format = new Intl.NumberFormat(htmlLang(language), { style: "currency", currency: currency === "R$" ? "BRL" : currency, maximumFractionDigits: 0 });
  const money = (value: number) => format.format(value);
  return `${money(min)} – ${money(max)}`;
};

export const leadServices = (services: Services[], texts: PagesTexts, language: string): LeadService[] =>
  services.map(({ sId, title, category, deliveryTime, price }) => ({ sId, title, category, facts: [[texts.deadline, deliveryTime], [texts.investment, priceRange(price, language)]] }));

/** O que alguém quer saber antes de escrever: disponibilidade, lugar e tempo de resposta. */
export function contactFacts({ availability, responseTimeHours }: OwnerResponse, hero: HeroTexts, texts: LandingTexts): [string, string][] {
  const openTo = availability && availability.status !== "unavailable" ? availability.openTo.map((kind) => hero.openTo[kind]).join(", ") : "";
  const facts: [string, string][] = [
    [texts.openToLabel, openTo],
    [texts.basedInLabel, texts.basedIn],
    [texts.replyLabel, responseTimeHours ? hero.responseTime.replace("{hours}", String(responseTimeHours)) : ""],
  ];
  return facts.filter(([, value]) => value);
}
