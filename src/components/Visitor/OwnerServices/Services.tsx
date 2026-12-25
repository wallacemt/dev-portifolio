import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { servicesStructuredData } from "@/lib/seo-utils";
import { getOwner } from "@/services/ownerApi";
import { getAllProjects } from "@/services/projects";
import { getService } from "@/services/servicesApi";
import { getContactTexts, getPageTexts, getUiTexts } from "@/services/uiTexts";
import { contactFacts, leadServices, priceRange } from "../Contact/contact-data";
import { ContactPanel } from "../Contact/ContactPanel";
import { RequestLink } from "../Contact/request-link";
import type { HeroTexts } from "../Hero/scene-texts";
import { SectionRetry } from "../Landing/_components/section-retry";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";
import { StructuredData } from "../SEO/StructuredData";
import { relatedProjects } from "./related-projects";
import { RelatedWork } from "./RelatedWork";

/** Tintas do cavalete. */
const PAINTS = ["#ff6a4d", "#ffb865", "#b57cf5", "#5fb7a5", "#f08bb4", "#6f9bff"];
const MAX_TECHS = 8;

/** O ateliê: cada serviço com prazo, preço, o que já foi feito nessa linha e o pedido ali mesmo. */
export async function Services({ language }: { language: string }) {
  const texts = await getPageTexts(language);
  const data = await getService(language).catch(() => null);
  if (!data) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.loadError} retryLabel={texts.retry} /></div>;
  const [contact, base, projects] = await Promise.all([
    getContactTexts(language),
    Promise.all([getOwner(language), getUiTexts<HeroTexts>("hero", language)]).catch(() => null),
    getAllProjects(language).then((res) => res.projects).catch(() => []),
  ]);

  const { services, connections } = data;
  const related = relatedProjects(services, projects);
  const partners = (id: string) => {
    const ids = new Set(connections.flatMap(({ fromId, toId }) => (fromId === id ? [toId] : toId === id ? [fromId] : [])));
    return services.filter((service) => service.id !== id && ids.has(service.id));
  };

  return (
    <>
      <StructuredData data={servicesStructuredData(services, language)} />
      <PageHero language={language} title={data.texts.title} description={data.texts.description} place="studio" cue="studio">
        <nav className="act works-index" aria-label={data.texts.title} style={{ "--i": 4 } as CSSProperties}>
          {services.map(({ id, title }) => <a key={id} href={`#service-${id}`} className="link-line">{title}</a>)}
        </nav>
      </PageHero>
      <ul className="works">
          {services.map(({ id, sId, title, description, technologies, deliveryTime, price }, index) => {
            const work = related.get(id) ?? [];
            return (
              <li key={id} style={{ "--paint": PAINTS[index % PAINTS.length] } as CSSProperties}>
                <Panel id={`service-${id}`}><div className="works-item">
                <div className="works-text">
                  <h2 className="font-principal">
                    {title}
                    <svg viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M4 13C52 5 96 17 148 10S246 7 296 12" /></svg>
                  </h2>
                  <p className="max-w-prose text-[1.0625rem] leading-relaxed text-foreground/90">{description}</p>
                  <dl>
                    <div><dt>{texts.deadline}</dt><dd>{deliveryTime}</dd></div>
                    <div><dt>{texts.investment}</dt><dd className="tabular-nums">{priceRange(price, language)}</dd></div>
                  </dl>
                  <p className="max-w-prose leading-relaxed text-roxo100">
                    {technologies.slice(0, MAX_TECHS).map((tech) => tech.title).join(", ")}
                    {technologies.length > MAX_TECHS && ` +${technologies.length - MAX_TECHS}`}
                  </p>
                  {partners(id).length > 0 && (
                    <p className="text-foreground/85">
                      {texts.worksWith}{": "}
                      {partners(id).map((partner, at, all) => <span key={partner.id}><a href={`#service-${partner.id}`} className="font-semibold underline decoration-roxo100/60 underline-offset-4 hover:text-roxo100">{partner.title}</a>{at < all.length - 1 && ", "}</span>)}
                    </p>
                  )}
                  <RequestLink language={language} request={{ kind: "project", service: sId }} className="btn btn-primary mt-2 justify-self-start">
                    {texts.request} <ArrowRightIcon aria-hidden="true" weight="bold" className="btn-icon" />
                  </RequestLink>
                </div>
                {work.length > 0 && <RelatedWork service={sId} projects={work} texts={texts} />}
                </div></Panel>
              </li>
            );
          })}
      </ul>
      {base && (
        <Panel cue="score">
          <ContactPanel titled texts={contact} services={leadServices(services, texts, language)} facts={contactFacts(base[0], base[1], texts)} email={base[0].email} language={language} source="services" />
        </Panel>
      )}
    </>
  );
}
