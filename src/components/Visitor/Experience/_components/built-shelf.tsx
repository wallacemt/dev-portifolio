import Image from "@/components/Visitor/Photo";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { Project } from "@/types/projects";
import { tallySkillsByProject } from "@/utilis/skill-project-count";

const SHOTS = 3;
const TOOLS = 8;

/** Ao lado da linha do tempo, a prova do trabalho: fotos dos últimos projetos e as ferramentas mais usadas neles. */
export function BuiltShelf({ projects, texts, language }: { projects: Project[]; texts: LandingTexts & PagesTexts; language: string }) {
  const tools = tallySkillsByProject(projects).slice(0, TOOLS);
  const base = `/watch/${language}`;
  return (
    <aside className="built">
      <section aria-labelledby="built-projects" data-step="">
        <h2 id="built-projects" className="font-principal act">{texts.projectsTitle}</h2>
        <ul className="built-shots">
          {projects.slice(0, SHOTS).map(({ id, title, previewImage }, index) => (
            <li key={id} className="act" style={{ "--i": index + 1, "--n": index } as CSSProperties}>
              <Link href={`${base}/projects`}>
                <span><Image src={previewImage} alt="" fill sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 75vw" /></span>
                <strong>{title}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {tools.length > 0 && (
        <section aria-labelledby="built-tools" data-step="">
          <h2 id="built-tools" className="font-principal act">{texts.skillsTitle}</h2>
          <ul className="built-tools">
            {tools.map(({ skill, count }, index) => (
              <li key={skill.id} className="act" style={{ "--i": index + 2, "--share": count / tools[0].count } as CSSProperties}>
                <Image src={skill.image} alt="" width={26} height={26} />
                <span>{skill.title}</span>
                <small>{count} {count === 1 ? texts.projectSingular : texts.projectPlural}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
