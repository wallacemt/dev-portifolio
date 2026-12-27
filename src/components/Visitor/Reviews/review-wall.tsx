"use client";
import { PencilSimpleLineIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { monthLabel } from "@/lib/months";
import { htmlLang } from "@/lib/html-lang";
import { getPublicReviews, type PublicReviews, type ReviewFilters } from "@/services/reviewsPublic";
import { Panel } from "../Landing/stage";
import { ReviewsSection } from "./Clothesline";
import { coverOf, paper, ReviewDialog, Signature, type Slip } from "./review-dialog";
import { Picker } from "../Form/fields";
import { ReviewText } from "./review-text";
import { Woodcut } from "./woodcut";
import "./reviews.css";

const ASPECTS = ["developer", "person"] as const;
const RELATIONSHIPS = ["colleague", "client", "classmate", "other"] as const;

/**
 * Cada lote que chega é um bloco próprio de colunas: o que já estava na tela não muda de lugar,
 * e o navegador nem desenha os blocos longe da tela (`content-visibility`, no CSS).
 */
export function ReviewWall({ first, filters, language, backdrop }: { first: PublicReviews; filters: ReviewFilters; language: string; backdrop: ReactNode }) {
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

  // Ainda sem recados: o mesmo varal da página inicial, com o folheto em branco pendurado.
  if (meta.total === 0 && !filters.aspect && !filters.relationship) {
    return (
      <Panel>
        {backdrop}
        <p className="act text-center text-lg text-foreground/90">{texts.firstOne}</p>
        <ReviewsSection {...first} language={language} heading={false} />
      </Panel>
    );
  }

  return (
    <Panel>
      {backdrop}
      <div className="wall-bar" aria-busy={pending}>
        <div className="page-filters">
          <Picker label={texts.aspect} all={texts.allAspects} value={filters.aspect ?? ""} onChange={(value) => filter("aspect", value)} options={ASPECTS.map((value) => ({ value, label: texts[value] }))} />
          <Picker label={texts.relationship} all={texts.allRelationships} value={filters.relationship ?? ""} onChange={(value) => filter("relationship", value)} options={RELATIONSHIPS.map((value) => ({ value, label: texts[value] }))} />
        </div>
        <button type="button" className="btn btn-outline" onClick={() => setSlip("form")}><PencilSimpleLineIcon aria-hidden="true" /> {texts.write}</button>
      </div>

      {meta.total === 0 && <p className="py-16 text-center text-lg text-foreground/85">{texts.noMatch}</p>}
      <div className="wall">
        {batches.map((reviews, batch) => (
          <ul key={batch}>
            {reviews.map((review, index) => {
              const cover = coverOf(review, batch * 24 + index);
              return (
              <li key={review.id} style={paper(cover.color)}>
                <Woodcut figure={cover.figure} />
                <p className="wall-kind">{texts[review.aspect]}<time dateTime={review.createdAt}>{monthLabel(review.createdAt, locale)}</time></p>
                <ReviewText review={review} texts={texts} language={language} />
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
