import type { CSSProperties, ReactNode } from "react";
import { legalTexts, type LegalBlock } from "@/lib/legal-texts";
import { htmlLang } from "@/lib/html-lang";
import { getOwner } from "@/services/ownerApi";
import { PageHero } from "../Page/PageHero";
import { Panel } from "../Landing/stage";
import "./legal.css";

const FALLBACK_EMAIL = "wallacesantanak0@gmail.com";
const EFFECTIVE_DATE = "2027-01-01";

function renderBlock(block: LegalBlock, email: string, index: number): ReactNode {
  if (block.kind === "text") return <p key={index}>{block.text}</p>;
  if (block.kind === "heading") return <h3 key={index}>{block.text}</h3>;
  if (block.kind === "facts") {
    return (
      <dl className="legal-facts" key={index}>
        {block.items.map(({ term, text }) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (block.kind === "list") {
    return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
  }
  if (block.kind === "email") {
    return <p key={index}>{block.label} <a href={`mailto:${email}`}>{email}</a>.</p>;
  }
  return <p key={index}><a href={block.url} target="_blank" rel="noopener noreferrer">{block.label}</a>.</p>;
}

export async function Legal({ language }: { language: string }) {
  const texts = legalTexts(language);
  const owner = await getOwner(language).catch(() => null);
  const email = owner?.email || FALLBACK_EMAIL;
  const href = `mailto:${email}?subject=${encodeURIComponent(texts.emailSubject)}`;
  const effective = new Intl.DateTimeFormat(htmlLang(language), {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${EFFECTIVE_DATE}T00:00:00Z`));

  let hero: ReactNode;
  try {
    hero = await PageHero({ language, title: texts.title, description: texts.description, place: "studio", cue: "score" });
  } catch {
    hero = (
      <Panel bleed top cue="score">
        <div className="page-hero-text">
          <h1 className="panel-title font-principal">{texts.title}</h1>
          <p>{texts.description}</p>
        </div>
      </Panel>
    );
  }

  return (
    <>
      {hero}
      <Panel>
        <section className="legal-summary">
          <div className="legal-heading">
            <h2 className="panel-title font-principal act" style={{ "--i": 0 } as CSSProperties}>{texts.summaryTitle}</h2>
            <p>{texts.effectiveLabel} <time dateTime={EFFECTIVE_DATE}>{effective}</time></p>
          </div>
          <div className="legal-summary-grid">
            {texts.summary.map((item, index) => (
              <article className="lit act" key={item.title} style={{ "--i": index + 1 } as CSSProperties}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <a className="btn btn-primary legal-action act" style={{ "--i": 5 } as CSSProperties} href={href}>
            {texts.emailAction}
          </a>
        </section>
      </Panel>
      <Panel>
        <div className="legal-document">
          <nav className="legal-index" aria-label={texts.indexTitle}>
            <h2 className="font-principal">{texts.indexTitle}</h2>
            <ol>
              {texts.sections.map(({ id, title }) => (
                <li key={id}><a href={`#${id}`}>{title}</a></li>
              ))}
            </ol>
          </nav>
          <div className="legal-sections">
            {texts.sections.map((section) => (
              <section id={section.id} data-step key={section.id} className="legal-section">
                <h2 className="font-principal">{section.title}</h2>
                {section.blocks.map((block, index) => renderBlock(block, email, index))}
              </section>
            ))}
          </div>
        </div>
      </Panel>
    </>
  );
}
