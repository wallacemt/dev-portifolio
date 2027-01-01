"use client";
import { isAxiosError } from "axios";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendReview, type ReviewsTexts } from "@/services/reviewsPublic";
import { legalLinkLabel } from "@/lib/legal-links";
import { REVIEW_COLORS, REVIEW_FIGURES, type ReviewColor, type ReviewFigure, type ReviewInput } from "@/types/review";
import { Check, Choices, Field, Input, wired } from "../Form/fields";
import { paper } from "./review-dialog";
import { Woodcut } from "./woodcut";

const MIN = 20;
const MAX = 500;
const RELATIONSHIPS = ["colleague", "client", "classmate", "other"] as const;
const ASPECTS = ["developer", "person"] as const;

type Errors = Partial<Record<string, string>>;

function validate(data: FormData, texts: ReviewsTexts): Errors {
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const errors: Errors = {};
  // Na ordem da tela: o foco vai para o primeiro.
  if (value("message").length < MIN) errors.message = texts.errorShort;
  if (value("name").length < 2) errors.name = texts.errorRequired;
  if (value("link") && !(/^https?:\/\/\S+$/i.test(value("link")) && URL.canParse(value("link")))) errors.link = texts.errorLink;
  if (!data.get("consent")) errors.consent = texts.errorRequired;
  return errors;
}

/** O cordel em branco: o recado vai para aprovação, não direto para o varal. */
export function ReviewForm({ texts, language }: { texts: ReviewsTexts; language: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [figure, setFigure] = useState<ReviewFigure>("jangada");
  const [color, setColor] = useState<ReviewColor>("amarelo");
  const [aspect, setAspect] = useState<string>(ASPECTS[0]);
  const [relationship, setRelationship] = useState<string>(RELATIONSHIPS[0]);
  const [preview, setPreview] = useState({ message: "", name: "" });
  const opened = useRef(0);
  const sent = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    opened.current = Date.now();
  }, []);
  useEffect(() => {
    if (state === "sent") sent.current?.focus();
  }, [state]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data, texts);
    setErrors(found);
    setFailure("");
    const [first] = Object.keys(found);
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    try {
      await sendReview({
        ...(Object.fromEntries(data) as unknown as ReviewInput),
        consent: true,
        language,
        elapsedMs: Date.now() - opened.current,
      });
      setState("sent");
    } catch (error) {
      setFailure(isAxiosError(error) && error.response?.status === 429 ? texts.errorLimit : texts.errorSend);
      setState("idle");
    }
  };

  const field = (name: string) => ({ ...wired(`review-${name}`, errors[name]), name });

  if (state === "sent") {
    return (
      <div className="slip-sent">
        <h3 ref={sent} tabIndex={-1} className="font-principal">{texts.sentTitle}</h3>
        <p>{texts.sentText}</p>
      </div>
    );
  }
  // Só os textos do próprio backend: se ele ainda for o antigo, a escolha fica sem rótulo e não aparece.
  const canChoose = Boolean(texts.figure);
  return (
    <form onSubmit={submit} noValidate className="slip-form">
      <div>
        <h3 className="font-principal">{texts.formTitle}</h3>
        <p className="mt-1 text-sm">{texts.formHint}</p>
      </div>
      {canChoose && (
        <div className="slip-cover">
          {/* O folheto como vai ficar no varal. */}
          <div className="booklet" aria-hidden="true" style={paper(color)}>
            <Woodcut key={figure} figure={figure} />
            {/* O gravador mascara o texto digitado nestes elementos. */}
            <span className="booklet-text rr-mask">{preview.message || texts.message}</span>
            <span className="booklet-name rr-mask">{preview.name || texts.name}</span>
          </div>
          <div className="slip-picks">
            <fieldset>
              <legend>{texts.figure}: {texts[`figure_${figure}`]}</legend>
              <div className="slip-figures" style={paper(color)}>
                {REVIEW_FIGURES.map((key) => (
                  <label key={key} title={texts[`figure_${key}`]}>
                    <input type="radio" name="figure" value={key} checked={key === figure} onChange={() => setFigure(key)} className="sr-only" aria-label={texts[`figure_${key}`]} />
                    <Woodcut figure={key} />
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>{texts.color}: {texts[`color_${color}`]}</legend>
              <div className="slip-colors">
                {REVIEW_COLORS.map((key) => (
                  <label key={key} title={texts[`color_${key}`]} style={paper(key)}>
                    <input type="radio" name="color" value={key} checked={key === color} onChange={() => setColor(key)} className="sr-only" aria-label={texts[`color_${key}`]} />
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      )}
      <Field id="review-message" label={texts.message} error={errors.message} count={`${preview.message.length}/${MAX}`}>
        <textarea {...field("message")} className="field-input" rows={4} maxLength={MAX} onChange={({ target }) => setPreview({ ...preview, message: target.value })} />
      </Field>
      <Choices name="aspect" legend={texts.aspect} value={aspect} onChange={setAspect} options={ASPECTS.map((value) => ({ value, label: texts[value] }))} />
      <Choices name="relationship" legend={texts.relationship} value={relationship} onChange={setRelationship} options={RELATIONSHIPS.map((value) => ({ value, label: texts[value] }))} />
      <Field id="review-name" label={texts.name} error={errors.name}>
        <Input {...field("name")} autoComplete="name" maxLength={80} onChange={({ target }) => setPreview({ ...preview, name: target.value })} />
      </Field>
      <div className="slip-pair">
        <Field id="review-role" label={texts.role}>
          <Input {...field("role")} autoComplete="organization-title" maxLength={100} />
        </Field>
        <Field id="review-link" label={texts.link} error={errors.link}>
          <Input {...field("link")} type="url" inputMode="url" placeholder="https://" maxLength={300} />
        </Field>
      </div>
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <Check {...field("consent")}>{texts.consent}</Check>
        {errors.consent && <p id="review-consent-error" className="slip-error">{errors.consent}</p>}
        <a href={`/watch/${language}/privacy#reviews`} target="_blank" rel="noopener noreferrer" className="link-line mt-2 inline-flex min-h-11 items-center">{legalLinkLabel(language)}</a>
      </div>
      <p role="alert" className="slip-error empty:hidden">{failure}</p>
      <button type="submit" disabled={state === "sending"} className="slip-send">{state === "sending" ? texts.sending : texts.send}</button>
    </form>
  );
}
