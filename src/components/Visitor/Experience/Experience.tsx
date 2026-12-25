import type { CSSProperties } from "react";
import { htmlLang } from "@/lib/html-lang";
import { getOwner } from "@/services/ownerApi";
import { getTimeline, type ExperienceTexts, type TimelineItem } from "@/services/timeline";
import { getAllProjects } from "@/services/projects";
import { getExperienceTexts, getPageTexts, getUiTexts } from "@/services/uiTexts";
import { contactFacts } from "../Contact/contact-data";
import { RequestLink } from "../Contact/request-link";
import type { HeroTexts } from "../Hero/scene-texts";
import { StaffBackdrop } from "../Landing/backdrops";
import { SectionRetry } from "../Landing/_components/section-retry";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";
import type { TimelineStep } from "../Timeline/steps";
import { Timeline } from "../Timeline/Timeline";
import { BuiltShelf } from "./_components/built-shelf";

/** Formação e certificações têm a página delas (/formation). */
const KINDS = ["experience", "project"] as const;

/** Os bastidores: onde trabalhou e o que construiu, em uma linha só. */
export async function Experience({ language }: { language: string }) {
  const [texts, data, own, owner, hero, projects] = await Promise.all([
    getPageTexts(language),
    getTimeline(language).catch(() => null),
    getExperienceTexts(language),
    getOwner(language).catch(() => null),
    getUiTexts<HeroTexts>("hero", language).catch(() => null),
    getAllProjects(language).then((res) => res.projects.filter(({ activate }) => activate !== false)).catch(() => []),
  ]);
  if (!data) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.loadError} retryLabel={texts.retry} /></div>;

  const labels: ExperienceTexts = { ...data.texts, ...own };
  const locale = htmlLang(language);
  const tagsOf = ({ kind, type, modality, end }: TimelineItem) => {
    const tags = [type && labels.type[type as keyof typeof labels.type], modality && labels.modality[modality]];
    if (!end) tags.push(kind === "project" ? labels.status.inDevelopment : labels.status.current);
    return tags.filter((tag): tag is string => Boolean(tag));
  };
  const steps = data.items.flatMap((item): TimelineStep[] => {
    if (!item.start || item.kind === "milestone") return [];
    return [{
      id: item.id, group: item.kind, title: item.title.trim(), place: item.subtitle?.trim() || null, image: null,
      start: item.start.slice(0, 7), end: item.end?.slice(0, 7) ?? null,
      tags: tagsOf(item), description: item.description ?? "", highlights: item.highlights ?? [], techs: item.techs ?? [],
      facts: [],
      links: [
        [labels.viewProject, item.project?.deploymentUrl], [labels.code, item.project?.repoUrl],
      ].flatMap(([label, href]) => (label && href ? [{ label, href }] : [])),
    }];
  });
  const facts = owner && hero ? contactFacts(owner, hero, texts) : [];
  const cv = owner && (language === "pt" ? owner.cvLinkPT : owner.cvLinkEN);

  return (
    <>
      <PageHero language={language} title={labels.title} description={labels.description} place="backstage" cue="score">
        {cv && <a href={cv} target="_blank" rel="noopener noreferrer" className="btn btn-outline act justify-self-start">{labels.downloadCv}</a>}
      </PageHero>
      <Panel>
        <StaffBackdrop />
        <div className="career-desk">
        <Timeline
          steps={steps}
          filters={KINDS.map((key) => ({ key, label: labels.filters[key] }))}
          texts={{ all: labels.filters.all, present: labels.present, more: labels.showDetails, empty: labels.empty }}
          now={new Date().toISOString().slice(0, 7)}
          locale={locale}
        />
        {projects.length > 0 && <BuiltShelf projects={projects} texts={texts} language={language} />}
        </div>
      </Panel>
      <PageHero closing language={language} title={labels.callTitle} place="room" cue="street">
        {facts.length > 0 && (
          <dl className="call-facts act" style={{ "--i": 3 } as CSSProperties}>
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        )}
        <div className="act flex flex-wrap items-center gap-x-5 gap-y-2" style={{ "--i": 5 } as CSSProperties}>
          <RequestLink language={language} request={{ kind: "recruiter" }} className="btn btn-primary">{labels.callButton}</RequestLink>
          {cv && <a href={cv} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">{labels.downloadCv}</a>}
        </div>
      </PageHero>
    </>
  );
}
