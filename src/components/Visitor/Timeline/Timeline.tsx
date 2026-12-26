"use client";
import { ArrowUpRightIcon, CaretDownIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { monthLabel } from "@/lib/months";
import { byYear, durationLabel, lengthOf, type TimelineStep } from "./steps";
import "./timeline.css";

interface TimelineProps {
  steps: TimelineStep[];
  filters: { key: string; label: string }[];
  texts: { all: string; present: string; more: string; empty: string };
  /** Mês atual, "AAAA-MM", vindo do servidor. */
  now: string;
  locale: string;
}

/** A linha do tempo: os anos ficam à vista na margem e a corda se acende até onde a pessoa leu. */
export function Timeline({ steps, filters, texts, now, locale }: TimelineProps) {
  const [filter, setFilter] = useState("");
  const present = filters.filter(({ key }) => steps.some(({ group }) => group === key));
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get("f") ?? "";
    if (steps.some(({ group }) => group === asked)) setFilter(asked);
  }, [steps]);
  const choose = (key: string) => {
    setFilter(key);
    const url = new URL(location.href);
    if (key) url.searchParams.set("f", key);
    else url.searchParams.delete("f");
    history.replaceState(history.state, "", url);
  };
  const years = useMemo(() => byYear(filter ? steps.filter(({ group }) => group === filter) : steps, now), [steps, filter, now]);

  return (
    <div className="timeline">
      {present.length > 1 && (
        <div className="timeline-filters needs-script">
          {[{ key: "", label: texts.all }, ...present].map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => choose(key)}>
              {label} <small>{key ? steps.filter(({ group }) => group === key).length : steps.length}</small>
            </button>
          ))}
        </div>
      )}
      {!years.length && <p>{texts.empty}</p>}
      {years.map((group) => (
        <section key={`${filter}${group.year}`} className="timeline-year" aria-label={group.year}>
          <h2 className="font-principal">{group.year}</h2>
          <ol>
            {group.steps.map((step, index) => {
              const open = !step.end;
              const months = lengthOf(step, now);
              const more = step.highlights.length > 0 || step.techs.length > 0;
              return (
                <li key={step.id} data-step="" data-open={open || undefined} data-group={step.group} style={{ "--n": index } as CSSProperties}>
                  <span className="timeline-pin" aria-hidden="true">
                    {step.image ? <Image src={step.image} alt="" width={52} height={52} /> : <span className="font-principal">{(step.place ?? step.title).charAt(0)}</span>}
                  </span>
                  <div className="timeline-body">
                    <p className="timeline-when">
                      <time dateTime={step.start}>{monthLabel(step.start, locale)}</time>
                      {step.end !== step.start && <> – {step.end ? <time dateTime={step.end}>{monthLabel(step.end, locale)}</time> : texts.present}</>}
                      {months > 1 && <span>{durationLabel(months, locale)}</span>}
                    </p>
                    <h3>{step.title}</h3>
                    {step.place && <p className="timeline-place">{step.place}</p>}
                    <p className="timeline-tags">{[...step.tags, ...step.facts].map((tag) => <span key={tag}>{tag}</span>)}</p>
                    {step.description && <p className="timeline-text">{step.description}</p>}
                    {more && (
                      <details className="timeline-more" open={open || undefined}>
                        <summary>{texts.more} <CaretDownIcon aria-hidden="true" weight="bold" /></summary>
                        {step.highlights.length > 0 && <ul>{step.highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
                        {step.techs.length > 0 && <p className="timeline-techs">{step.techs.join(", ")}</p>}
                      </details>
                    )}
                    {step.links.length > 0 && (
                      <p className="timeline-links">
                        {step.links.map(({ label, href }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="link-line">{label} <ArrowUpRightIcon aria-hidden="true" /></a>)}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
