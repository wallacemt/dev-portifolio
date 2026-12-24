"use client";
import { isAxiosError } from "axios";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { sendReview, type ReviewsTexts } from "@/services/reviewsPublic";
import { REVIEW_COLORS, REVIEW_FIGURES, type ReviewColor, type ReviewFigure, type ReviewInput } from "@/types/review";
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

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="slip-field">
      <label htmlFor={`review-${name}`}>{label}</label>
      {children}
      {error && <p id={`review-${name}-error`} className="slip-error">{error}</p>}
    </div>
  );
}

/** O cordel em branco: o recado vai para aprovação, não direto para o varal. */
export function ReviewForm({ texts, language }: { texts: ReviewsTexts; language: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [figure, setFigure] = useState<ReviewFigure>("jangada");
  const [color, setColor] = useState<ReviewColor>("amarelo");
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

  const field = (name: string) => ({
    id: `review-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `review-${name}-error` : undefined,
  });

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
            <span className="booklet-text">{preview.message || texts.message}</span>
            <span className="booklet-name">{preview.name || texts.name}</span>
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
      <Field name="message" label={texts.message} error={errors.message}>
        <textarea {...field("message")} rows={4} maxLength={MAX} onChange={({ target }) => setPreview({ ...preview, message: target.value })} />
        <span aria-hidden="true" className="slip-count">{preview.message.length}/{MAX}</span>
      </Field>
      <fieldset className="slip-choice">
        <legend>{texts.aspect}</legend>
        {ASPECTS.map((aspect, index) => (
          <label key={aspect}><input type="radio" name="aspect" value={aspect} defaultChecked={!index} />{texts[aspect]}</label>
        ))}
      </fieldset>
      <div className="slip-pair">
        <Field name="name" label={texts.name} error={errors.name}>
          <input {...field("name")} autoComplete="name" maxLength={80} onChange={({ target }) => setPreview({ ...preview, name: target.value })} />
        </Field>
        <Field name="relationship" label={texts.relationship}>
          <select {...field("relationship")}>
            {RELATIONSHIPS.map((key) => <option key={key} value={key}>{texts[key]}</option>)}
          </select>
        </Field>
        <Field name="role" label={texts.role}>
          <input {...field("role")} autoComplete="organization-title" maxLength={100} />
        </Field>
        <Field name="link" label={texts.link} error={errors.link}>
          <input {...field("link")} type="url" inputMode="url" placeholder="https://" maxLength={300} />
        </Field>
      </div>
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label className="slip-consent"><input type="checkbox" {...field("consent")} />{texts.consent}</label>
        {errors.consent && <p id="review-consent-error" className="slip-error">{errors.consent}</p>}
      </div>
      <p role="alert" className="slip-error empty:hidden">{failure}</p>
      <button type="submit" disabled={state === "sending"} className="slip-send">{state === "sending" ? texts.sending : texts.send}</button>
    </form>
  );
}
