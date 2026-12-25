import { getAllProjects } from "@/services/projects";
import { getSkillNotFilter } from "@/services/skillsApi";
import { getPageTexts, type PagesTexts } from "@/services/uiTexts";
import { StackType, type Skill } from "@/types/skills";
import { tallySkillsByProject } from "@/utilis/skill-project-count";
import { SectionRetry } from "../Landing/_components/section-retry";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";
import { SkillPlay } from "./_components/skill-play";
import { SkillString } from "./_components/skill-string";

const STACK_LABELS: Record<StackType, keyof PagesTexts> = {
  frontend: "stackFrontend", backend: "stackBackend", mobile: "stackMobile", desktop: "stackDesktop",
  devops: "stackDevops", design: "stackDesign", other: "stackOther",
};
const STACKS = Object.keys(STACK_LABELS) as StackType[];

/** Um salão de discos para brincar e, embaixo, as cordas: da habilidade mais usada para a menos usada, por área. */
export async function Skills({ language }: { language: string }) {
  const texts = await getPageTexts(language);
  const data = await getSkillNotFilter(language).catch(() => null);
  if (!data) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.skillsError} retryLabel={texts.retry} /></div>;

  const projects = await getAllProjects(language).then((res) => res.projects).catch(() => []);
  const counts = new Map(tallySkillsByProject(projects).map(({ skill, count }) => [skill.id, count]));
  const count = ({ id }: Skill) => counts.get(id) ?? 0;
  const known = new Set<string>(STACKS);
  const groups = STACKS.map((stack) => ({
    stack,
    skills: data.skills.filter((skill) => skill.stack === stack || (stack === "other" && !known.has(skill.stack))).sort((a, b) => count(b) - count(a)),
  })).filter(({ skills }) => skills.length);

  const uses = new Map<string, string[]>();
  for (const { title, activate, skills: used } of projects) if (activate) for (const { id } of used?.content ?? []) uses.set(id, [...(uses.get(id) ?? []), title]);
  const play = groups.flatMap(({ stack, skills }) => skills.map(({ id, title, image, subSkils }) => ({ id, title, image, stack, subs: subSkils, projects: uses.get(id) ?? [] })));
  // Maiores primeiro: caem antes e formam a base do monte.
  play.sort((a, b) => b.projects.length - a.projects.length);

  return (
    <>
      <PageHero language={language} title={data.texts.title} description={data.texts.description} place="hands" cue="strings" />
      {play.length > 0 && <Panel><SkillPlay skills={play} stacks={groups.map(({ stack }) => ({ key: stack, label: texts[STACK_LABELS[stack]] }))} texts={texts} language={language} /></Panel>}
      <Panel>
        <div className="stacks">
          {groups.map(({ stack, skills }) => (
            <section key={stack} aria-labelledby={`stack-${stack}`}>
              <h2 id={`stack-${stack}`} className="font-principal">{texts[STACK_LABELS[stack]]}</h2>
              <ul>
                {skills.map((skill, index) => {
                  const used = count(skill);
                  return (
                    <li key={skill.id} data-step="">
                      <SkillString
                        skill={skill}
                        note={index}
                        usage={used ? { label: `${used} ${used === 1 ? texts.projectSingular : texts.projectPlural}`, href: `/watch/${language}/projects?tech=${encodeURIComponent(skill.title)}` } : null}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </Panel>
    </>
  );
}
