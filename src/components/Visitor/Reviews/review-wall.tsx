"use client";
import { PencilSimpleLineIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { monthLabel } from "@/lib/months";
import { htmlLang } from "@/lib/html-lang";
import { getPublicReviews, type PublicReviews, type ReviewFilters } from "@/services/reviewsPublic";
import { Panel } from "../Landing/stage";
import { coverOf, paper, ReviewDialog, Signature, type Slip } from "./review-dialog";
import { Woodcut } from "./woodcut";
import "./reviews.css";

const ASPECTS = ["developer", "person"] as const;
const RELATIONSHIPS = ["colleague", "client", "classmate", "other"] as const;

/**
 * Cada lote que chega é um bloco próprio de colunas: o que já estava na tela não muda de lugar,
 * e o navegador nem desenha os blocos longe da tela (`content-visibility`, no CSS).
 */
export function ReviewWall({ first, filters, language }: { first: PublicReviews; filters: ReviewFilters; language: string }) {
  const { texts } = first;
  const router = useRouter();
  const [batches, setBatches] = useState([first.reviews]);
  const [meta, setMeta] = useState(first.meta);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [slip, setSlip] = useState<Slip>(null);
  const [pending, startTransition] = useTransition();
  const locale = htmlLang(language);

  const filter = (key: keyof ReviewFilters, value: string) => {
    const next = new URLSearchParams();
    for (const [name, current] of Object.entries({ ...filters, [key]: value })) if (current) next.set(name, current);
    startTransition(() => router.replace(`?${next}`, { scroll: false }));
  };
  const more = async () => {
    setState("loading");
    try {
      const next = await getPublicReviews(language, { ...filters, page: meta.page + 1 });
      // Um recado publicado enquanto a pessoa lê empurra os outros: descarta os que já estão na tela.
      const known = new Set(batches.flat().map(({ id }) => id));
      setBatches([...batches, next.reviews.filter(({ id }) => !known.has(id))]);
      setMeta(next.meta);
      setState("idle");
    } catch {
      setState("error");
    }
  };

  return (
    <Panel free>
      <div className="wall-bar" aria-busy={pending}>
        <div className="page-filters">
          <select aria-label={texts.aspect} value={filters.aspect ?? ""} onChange={(event) => filter("aspect", event.target.value)}>
            <option value="">{texts.allAspects}</option>
            {ASPECTS.map((aspect) => <option key={aspect} value={aspect}>{texts[aspect]}</option>)}
          </select>
          <select aria-label={texts.relationship} value={filters.relationship ?? ""} onChange={(event) => filter("relationship", event.target.value)}>
            <option value="">{texts.allRelationships}</option>
            {RELATIONSHIPS.map((relationship) => <option key={relationship} value={relationship}>{texts[relationship]}</option>)}
          </select>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => setSlip("form")}><PencilSimpleLineIcon aria-hidden="true" /> {texts.write}</button>
      </div>

      {meta.total === 0 && <p className="py-16 text-center text-lg text-foreground/85">{filters.aspect || filters.relationship ? texts.noMatch : texts.firstOne}</p>}
      <div className="wall">
        {batches.map((reviews, batch) => (
          <ul key={batch}>
            {reviews.map((review, index) => {
              const cover = coverOf(review, batch * 24 + index);
              return (
              <li key={review.id} style={paper(cover.color)}>
                <Woodcut figure={cover.figure} />
                <p className="wall-kind">{texts[review.aspect]}<time dateTime={review.createdAt}>{monthLabel(review.createdAt, locale)}</time></p>
                <blockquote lang={review.language}>{review.message}</blockquote>
                <Signature review={review} texts={texts} />
              </li>
              );
            })}
          </ul>
        ))}
      </div>
      <p role="alert" className="text-center text-foreground/85 empty:hidden">{state === "error" ? texts.errorLoad : ""}</p>
      {meta.hasNextPage && (
        <button type="button" className="btn btn-outline mx-auto" onClick={more} disabled={state === "loading"} aria-busy={state === "loading"}>
          {texts.more} <span className="tabular-nums">({batches.flat().length}/{meta.total})</span>
        </button>
      )}
      <ReviewDialog slip={slip} onClose={() => setSlip(null)} texts={texts} language={language} />
    </Panel>
  );
}
