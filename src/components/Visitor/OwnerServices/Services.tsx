import type { CSSProperties } from "react";
import { htmlLang } from "@/lib/html-lang";
import { getOwner } from "@/services/ownerApi";
import { getService } from "@/services/servicesApi";
import { getPageTexts, getUiTexts } from "@/services/uiTexts";
import type { HeroTexts } from "../Hero/scene-texts";
import { LandingCtaSection } from "../Landing/_components/landing-cta-section";
import { SectionRetry } from "../Landing/_components/section-retry";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";

/** Tintas do cavalete. */
const PAINTS = ["#ff6a4d", "#ffb865", "#b57cf5", "#5fb7a5", "#f08bb4", "#6f9bff"];
const MAX_TECHS = 7;

/** O ateliê: cada serviço é uma pincelada, com prazo e faixa de preço à vista. */
export async function Services({ language }: { language: string }) {
  const texts = await getPageTexts(language);
  const data = await getService(language).catch(() => null);
  if (!data) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.loadError} retryLabel={texts.retry} /></div>;
  const contact = await Promise.all([getOwner(language), getUiTexts<HeroTexts>("hero", language)]).catch(() => null);

  const { services, connections } = data;
  const money = (value: number, currency: string) => `${currency} ${value.toLocaleString(htmlLang(language))}`;
  const partners = (id: string) => {
    const ids = new Set(connections.flatMap(({ fromId, toId }) => (fromId === id ? [toId] : toId === id ? [fromId] : [])));
    return services.filter((service) => service.id !== id && ids.has(service.id));
  };

  return (
    <>
      <PageHero title={data.texts.title} description={data.texts.description} art={{ src: "/hero/tarde.jpg", className: "page-hero-studio" }} cue="studio" />
      <Panel free>
        <ul className="works">
          {services.map(({ id, title, description, technologies, deliveryTime, price }, index) => (
            <li key={id} id={`service-${id}`} style={{ "--paint": PAINTS[index % PAINTS.length] } as CSSProperties}>
              <div>
                <h2 className="font-principal">
                  {title}
                  <svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M4 13C52 5 96 17 148 10S246 7 296 12" /></svg>
                </h2>
                <p className="mt-4 max-w-prose leading-relaxed text-foreground/90">{description}</p>
                <p className="mt-3 max-w-prose text-sm leading-relaxed text-roxo100">
                  {technologies.slice(0, MAX_TECHS).map((tech) => tech.title).join(", ")}
                  {technologies.length > MAX_TECHS && ` +${technologies.length - MAX_TECHS}`}
                </p>
              </div>
              <dl>
                <div><dt>{texts.deadline}</dt><dd>{deliveryTime}</dd></div>
                <div><dt>{texts.investment}</dt><dd className="tabular-nums">{money(price.min, price.currency)} – {money(price.max, price.currency)}</dd></div>
                {partners(id).length > 0 && (
                  <div>
                    <dt>{texts.worksWith}</dt>
                    <dd>{partners(id).map((partner, at, all) => <span key={partner.id}><a href={`#service-${partner.id}`} className="underline decoration-roxo100/60 underline-offset-4 hover:text-roxo100">{partner.title}</a>{at < all.length - 1 && ", "}</span>)}</dd>
                  </div>
                )}
              </dl>
            </li>
          ))}
        </ul>
      </Panel>
      {contact && data.texts.cta && (
        <Panel bleed free cue="street">
          <LandingCtaSection texts={data.texts} owner={contact[0]} hero={contact[1]} landing={texts} language={language} />
        </Panel>
      )}
    </>
  );
}
