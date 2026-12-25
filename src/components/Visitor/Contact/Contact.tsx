import { getOwner } from "@/services/ownerApi";
import { getService } from "@/services/servicesApi";
import { getContactTexts, getPageTexts, getUiTexts } from "@/services/uiTexts";
import type { HeroTexts } from "../Hero/scene-texts";
import { SectionRetry } from "../Landing/_components/section-retry";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";
import { contactFacts, leadServices } from "./contact-data";
import { ContactPanel } from "./ContactPanel";

/** A mesa do quarto, com o papel em branco: o pedido de contato. */
export async function Contact({ language }: { language: string }) {
  const [texts, contact] = await Promise.all([getPageTexts(language), getContactTexts(language)]);
  const [base, services] = await Promise.all([
    Promise.all([getOwner(language), getUiTexts<HeroTexts>("hero", language)]).catch(() => null),
    getService(language).then((data) => data.services).catch(() => []),
  ]);
  if (!base) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.loadError} retryLabel={texts.retry} /></div>;
  return (
    <>
      <PageHero language={language} title={contact.title} description={contact.description} place="room" cue="score" />
      <Panel>
        <ContactPanel texts={contact} services={leadServices(services, texts, language)} facts={contactFacts(base[0], base[1], texts)} email={base[0].email} language={language} source="contact" />
      </Panel>
    </>
  );
}
