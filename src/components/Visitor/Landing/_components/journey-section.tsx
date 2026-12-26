"use client";
import { ArrowUpRightIcon, BriefcaseIcon, GraduationCapIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useState, type CSSProperties } from "react";
import { htmlLang } from "@/lib/html-lang";
import { monthLabel } from "@/lib/months";
import type { ExperienceTexts } from "@/services/timeline";
import type { LandingTexts } from "@/services/uiTexts";
import { pluckNote } from "../../Hero/scene-audio";
import { journeyScore, type JourneyStep } from "../journey";
import { SectionHeading } from "./section-heading";
import { Tally } from "./tally";
import "../career.css";

interface JourneySectionProps {
  steps: JourneyStep[];
  /** Mês atual, "AAAA-MM", decidido no servidor. */
  now: string;
  texts: LandingTexts;
  experienceTexts: ExperienceTexts;
  certificateLabel: string;
  language: string;
}

/** De baixo para cima, a melodia sobe. */
const SCALE = [587.33, 523.25, 440, 392, 329.63, 293.66, 261.63, 220];

/** O logo da instituição; sem ele, um símbolo do tipo de etapa. */
function Crest({ step, size }: { step: JourneyStep; size: number }) {
  const Icon = step.kind === "work" ? BriefcaseIcon : GraduationCapIcon;
  return (
    <span className="crest" data-logo={Boolean(step.logo)} aria-hidden="true" style={{ "--crest": `${size}px` } as CSSProperties}>
      {step.logo ? <Image src={step.logo} alt="" width={size * 2} height={size * 2} /> : <Icon weight="fill" />}
    </span>
  );
}

/** Partitura da carreira: cada etapa é uma nota que começa no mês em que começou e soa pelo tempo que durou. */
export function JourneySection({ steps, now, texts, experienceTexts, certificateLabel, language }: JourneySectionProps) {
  const [current, setCurrent] = useState(() => (steps.find(({ kind }) => kind === "work") ?? steps[0]).id);
  const [open, setOpen] = useState(false);
  const { notes, years } = journeyScore(steps, now);
  const locale = htmlLang(language);
  const period = ({ start, end }: JourneyStep) => `${monthLabel(start, locale)} – ${end ? monthLabel(end, locale) : experienceTexts.present}`;

  return (
    <>
      <SectionHeading title={texts.journeyTitle} description={texts.journeyDescription} action={{ href: `/watch/${language}/formation`, label: texts.viewAll }} />
      <div className="journey">
        <div className="score act" style={{ "--i": 3 } as CSSProperties}>
          <div className="score-years" aria-hidden="true">
            {years.map(({ year, at }) => <span key={year} style={{ left: `${at}%` }}>{year}</span>)}
          </div>
          <ol>
            {steps.map((step, index) => (
              <li key={step.id}>
                <button
                  type="button"
                  className="note"
                  data-kind={step.kind}
                  data-late={notes[index].from > 45 || undefined}
                  data-open={!step.end || undefined}
                  aria-pressed={step.id === current}
                  aria-controls="journey-detail"
                  onClick={() => {
                    setCurrent(step.id);
                    setOpen(false);
                    pluckNote(SCALE[index % SCALE.length], 0.2);
                  }}
                  style={{ "--from": `${notes[index].from}%`, "--length": `${notes[index].length}%`, "--n": steps.length - index } as CSSProperties}
                >
                  <span className="note-title"><Crest step={step} size={22} />{step.title}</span>
                  <span className="note-bar" aria-hidden="true" />
                  <span className="note-head" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Todas as etapas vão no HTML; só a escolhida aparece. */}
        <div id="journey-detail" className="act" aria-live="polite" style={{ "--i": 5 } as CSSProperties}>
          {steps.map((step) => (
            <article key={step.id} hidden={step.id !== current} className="journey-step" data-kind={step.kind}>
              <div className="journey-head">
                <Crest step={step} size={72} />
                <div>
                  <p className="journey-period">{period(step)}</p>
                  <p className="journey-place">{[step.place, step.detail].filter(Boolean).join(", ")}</p>
                  {step.hours && (
                    <p className="journey-hours font-principal">
                      {/* Só a etapa aberta conta: ao trocar, o número começa de novo. */}
                      {step.id === current ? <Tally value={step.hours} locale={locale} /> : step.hours.toLocaleString(locale)}<small>h</small>
                    </p>
                  )}
                </div>
              </div>
              <h3 className="font-principal">{step.title}</h3>
              <p className="journey-text">{step.description}</p>
              {step.highlights.length > 0 && (
                <>
                  <button type="button" className="link-line journey-more" aria-expanded={open} onClick={() => setOpen(!open)}>
                    {open ? experienceTexts.hideDetails : experienceTexts.showDetails}
                  </button>
                  <ul data-shown={open}>
                    {step.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                </>
              )}
              {step.link && (
                <a href={step.link} target="_blank" rel="noopener noreferrer" className="link-line inline-flex min-h-11 items-center gap-2 font-semibold">
                  {certificateLabel} <ArrowUpRightIcon aria-hidden="true" weight="bold" />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
