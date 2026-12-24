import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import type { CSSProperties } from "react";
import { htmlLang } from "@/lib/html-lang";
import { getAllBadges } from "@/services/badgeApi";
import { getAllCertifications } from "@/services/certificationApi";
import { getFormations } from "@/services/formationApi";
import { getPageTexts } from "@/services/uiTexts";
import { AwardsSection } from "../Landing/_components/awards-section";
import { SectionRetry } from "../Landing/_components/section-retry";
import { RibbonsBackdrop } from "../Landing/backdrops";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";

const year = (date: string) => new Date(date).getUTCFullYear();

/** A igreja no alto da ladeira: os estudos por ano e, nas fitas, as certificações. */
export async function Formations({ language }: { language: string }) {
  const [texts, data, credentials, seals] = await Promise.all([
    getPageTexts(language),
    getFormations(language).catch(() => null),
    getAllCertifications(language).catch(() => null),
    getAllBadges(language).catch(() => null),
  ]);
  if (!data) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.loadError} retryLabel={texts.retry} /></div>;

  const { formations, texts: labels } = data;
  const locale = htmlLang(language);
  const done = formations.filter(({ concluded }) => concluded);
  const stats = [
    [formations.length, labels.stats.formations],
    [done.reduce((sum, { workload }) => sum + (workload || 0), 0), labels.stats.studyHours],
    [formations.filter(({ certificationUrl }) => certificationUrl).length, labels.stats.certificaos],
  ] as const;

  return (
    <>
      <PageHero title={labels.title} description={labels.description} art={{ src: "/hero/paisagem-tarde.jpg", mask: "/hero/mascara-paisagem.png", className: "page-hero-church" }} cue="bells">
        <dl className="page-stats act" style={{ "--i": 4 } as CSSProperties}>
          {stats.map(([value, label]) => <div key={label}><dt>{label}</dt><dd className="font-principal">{value.toLocaleString(locale)}</dd></div>)}
        </dl>
      </PageHero>
      <Panel free>
        <ol className="studies">
          {formations.map(({ id, title, institution, image, initialDate, endDate, description, workload, concluded, certificationUrl }) => {
            const from = year(initialDate);
            const to = endDate ? year(endDate) : from;
            return (
              <li key={id}>
                <p className="studies-years font-principal"><time dateTime={String(from)}>{from}</time>{to !== from && <> – <time dateTime={String(to)}>{to}</time></>}</p>
                <div>
                  <h2>{title}</h2>
                  <p className="studies-school">{image && <Image src={image} alt="" width={32} height={32} />}{institution}</p>
                  <p className="max-w-prose leading-relaxed text-foreground/85">{description}</p>
                </div>
                <div className="studies-facts">
                  <p>{concluded ? labels.formationStatsText.conclude : labels.formationStatsText.inProgress}</p>
                  {workload > 0 && <p>{texts.hours.replace("{hours}", workload.toLocaleString(locale))}</p>}
                  {certificationUrl && <a href={certificationUrl} target="_blank" rel="noopener noreferrer" className="link-line inline-flex min-h-11 w-fit items-center gap-1 font-semibold text-foreground">{labels.formationStatsText.certificationText} <ArrowUpRightIcon aria-hidden="true" /></a>}
                </div>
              </li>
            );
          })}
        </ol>
      </Panel>
      {credentials && (credentials.certifications.length > 0 || Boolean(seals?.badges.length)) && (
        <Panel free>
          <RibbonsBackdrop />
          <AwardsSection complete certifications={credentials.certifications} badges={seals?.badges ?? []} texts={texts} certificationTexts={credentials.texts} badgesTitle={seals?.texts.title ?? ""} language={language} />
        </Panel>
      )}
    </>
  );
}
