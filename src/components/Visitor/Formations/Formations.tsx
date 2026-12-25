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
import type { TimelineStep } from "../Timeline/steps";
import { Timeline } from "../Timeline/Timeline";

/** A igreja no alto da ladeira: os estudos em linha do tempo e, nas fitas, as certificações. */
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

  const typeLabel = (type: string) => texts[`type_${type}` in texts ? (`type_${type}` as "type_other") : "type_other"];
  const steps = formations.map(({ id, title, institution, image, initialDate, endDate, description, workload, concluded, certificationUrl, type }): TimelineStep => ({
    id, group: type, title: title.trim(), place: institution.trim(), image: image || null, description,
    start: initialDate.slice(0, 7), end: concluded ? (endDate || initialDate).slice(0, 7) : null,
    tags: [typeLabel(type), concluded ? labels.formationStatsText.conclude : labels.formationStatsText.inProgress],
    facts: workload ? [texts.hours.replace("{hours}", workload.toLocaleString(locale))] : [],
    highlights: [], techs: [],
    links: certificationUrl ? [{ label: labels.formationStatsText.certificationText, href: certificationUrl }] : [],
  }));

  return (
    <>
      <PageHero language={language} title={labels.title} description={labels.description} place="shore" cue="bells">
        <dl className="page-stats act" style={{ "--i": 4 } as CSSProperties}>
          {stats.map(([value, label]) => <div key={label}><dt>{label}</dt><dd className="font-principal">{value.toLocaleString(locale)}</dd></div>)}
        </dl>
      </PageHero>
      <Panel>
        <Timeline
          steps={steps}
          filters={[...new Set(formations.map(({ type }) => type))].map((type) => ({ key: type, label: typeLabel(type) }))}
          texts={{ all: texts.all, present: labels.formationStatsText.inProgress, more: "", empty: "" }}
          now={new Date().toISOString().slice(0, 7)}
          locale={locale}
        />
      </Panel>
      {credentials && (credentials.certifications.length > 0 || Boolean(seals?.badges.length)) && (
        <Panel>
          <RibbonsBackdrop />
          <AwardsSection complete certifications={credentials.certifications} badges={seals?.badges ?? []} texts={texts} certificationTexts={credentials.texts} badgesTitle={seals?.texts.title ?? ""} language={language} />
        </Panel>
      )}
    </>
  );
}
