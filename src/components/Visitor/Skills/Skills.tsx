import { getAllProjects } from "@/services/projects";
import { getSkillNotFilter } from "@/services/skillsApi";
import { getPageTexts, type PagesTexts } from "@/services/uiTexts";
import { StackType, type Skill } from "@/types/skills";
import { tallySkillsByProject } from "@/utilis/skill-project-count";
import { SectionRetry } from "../Landing/_components/section-retry";
import { Panel } from "../Landing/stage";
import { PageHero } from "../Page/PageHero";
import { SkillString } from "./_components/skill-string";

const STACK_LABELS: Record<StackType, keyof PagesTexts> = {
  frontend: "stackFrontend", backend: "stackBackend", mobile: "stackMobile", desktop: "stackDesktop",
  devops: "stackDevops", design: "stackDesign", other: "stackOther",
};
const STACKS = Object.keys(STACK_LABELS) as StackType[];

/** Cada habilidade é uma corda, da mais usada para a menos usada; tocar nela mostra o que há por trás. */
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

  return (
    <>
      <PageHero title={data.texts.title} description={data.texts.description} art={{ src: "/landing/maos-e-cordas.jpg", className: "page-hero-photo" }} cue="strings" />
      <Panel free>
        <div className="stacks">
          {groups.map(({ stack, skills }) => (
            <section key={stack} aria-labelledby={`stack-${stack}`}>
              <h2 id={`stack-${stack}`} className="font-principal">{texts[STACK_LABELS[stack]]}</h2>
              <ul>
                {skills.map((skill, index) => {
                  const used = count(skill);
                  return (
                    <li key={skill.id}>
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
