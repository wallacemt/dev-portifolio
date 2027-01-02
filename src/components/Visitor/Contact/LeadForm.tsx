"use client";
import { ArrowClockwiseIcon, ArrowLeftIcon, ArrowRightIcon, EnvelopeSimpleIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { isAxiosError } from "axios";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { canSend, TURNSTILE_ACTIONS, useTurnstile } from "@/hooks/use-turnstile";
import { htmlLang } from "@/lib/html-lang";
import { legalLinkLabel } from "@/lib/legal-links";
import type { ContactTexts } from "@/services/contact-texts";
import { enrichLead, getBudgetRanges, sendLead, type BudgetRange, type BudgetRanges } from "@/services/leadsPublic";
import { Choices, Field, Input, wired } from "../Form/fields";
import { playCue } from "../Radio/cues";
import {
  checkLead, DEADLINES, EMPTY_LEAD, extrasFor, INFRA, INTEGRATIONS, leadBody, leadDetails, leadMail, MATERIALS, MAX_TEXT, PLATFORMS, STAGES, STEPS,
  type LeadDraft, type LeadErrors, type LeadField,
} from "./lead-rules";
import { LEAD_EVENT, type LeadRequest } from "./request-link";
import { SendOff, type Receipt } from "./SendOff";
import "./contact.css";

export interface LeadService {
  sId: string;
  title: string;
  category: string;
  /** Prazo e faixa de preço, já formatados. */
  facts: [label: string, value: string][];
}

interface LeadFormProps {
  texts: ContactTexts;
  services: LeadService[];
  email: string;
  language: string;
  source: "contact" | "services" | "experience";
}

const DRAFT_KEY = "contact:draft";
const ERROR_TEXT = { required: "errorRequired", choose: "errorChoose", short: "errorShort", email: "errorEmail", phone: "errorPhone", link: "errorLink" } as const;
const HELD_TEXT = { wait: "checkWait", click: "checkClick", failed: "checkFailed", ready: "checkWait" } as const;
/** Folga sobre os 3 s de `MIN_ELAPSED_MS`, em `leadService.ts` no backend. */
const HUMAN_MS = 3500;
const LISTS = ["platforms", "materials", "integrations"];
type State = "idle" | "sending" | Receipt;

const label = (texts: ContactTexts, key: string) => texts[key as keyof ContactTexts];
const pick = (texts: ContactTexts, prefix: string, values: readonly string[]) => values.map((value) => ({ value, label: label(texts, `${prefix}_${value}`) }));

function rangeLabel({ min, max }: BudgetRange, currency: string, texts: ContactTexts, locale: string) {
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  if (min === null) return texts.budgetUpTo.replace("{value}", money(max ?? 0));
  if (max === null) return texts.budgetOver.replace("{value}", money(min));
  return `${money(min)} – ${money(max)}`;
}

/** O pedido de contato, em etapas curtas. As perguntas mudam com o serviço; o rascunho fica no navegador até o envio. */
export function LeadForm({ texts, services, email, language, source }: LeadFormProps) {
  const [draft, setDraft] = useState<LeadDraft>(EMPTY_LEAD);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<LeadErrors>({});
  const [state, setState] = useState<State>("idle");
  const [failure, setFailure] = useState("");
  const [budget, setBudget] = useState<BudgetRanges | null>(null);
  const [prefilled, setPrefilled] = useState("");
  const opened = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const steps = STEPS[draft.kind];
  const last = step === steps.length - 1;
  const service = services.find(({ sId }) => sId === draft.service);
  const project = draft.kind === "project";
  const { box, check, token: verified, renew } = useTurnstile(last && typeof state === "string", htmlLang(language), TURNSTILE_ACTIONS.lead);
  /** A API descarta em silêncio o que chega rápido demais; com o rascunho pronto, uma pessoa consegue isso. */
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), HUMAN_MS);
    return () => clearTimeout(timer);
  }, []);
  /** Na última etapa, só envia depois da verificação. */
  const held = last && canSend && (check !== "ready" || !settled);

  useEffect(() => {
    opened.current = Date.now();
    let next = EMPTY_LEAD;
    try {
      next = { ...EMPTY_LEAD, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}") };
    } catch {
      // Sem rascunho guardado.
    }
    const query = new URLSearchParams(location.search);
    const apply = ({ kind, service: asked, about }: LeadRequest) => {
      const known = asked && services.some(({ sId }) => sId === asked) ? asked : "";
      setDraft((current) => ({
        ...current,
        kind: kind ?? (known || about ? "project" : current.kind),
        service: known || current.service,
        description: about && !current.description.includes(about) ? `${about}\n${current.description}` : current.description,
      }));
      if (known) setPrefilled(known);
      setErrors({});
      setFailure("");
      setState("idle");
      setStep(known ? 1 : 0);
    };
    setDraft(next);
    const type = query.get("type");
    apply({ kind: type === "recruiter" || type === "project" ? type : undefined, service: query.get("service") ?? undefined, about: query.get("about")?.slice(0, 200) });
    const open = (event: Event) => {
      moved.current = true;
      apply((event as CustomEvent<LeadRequest>).detail);
    };
    addEventListener(LEAD_EVENT, open);
    return () => removeEventListener(LEAD_EVENT, open);
  }, [services]);
  useEffect(() => {
    getBudgetRanges(language).then(setBudget).catch(() => {});
  }, [language]);
  useEffect(() => {
    if (draft === EMPTY_LEAD) return;
    try {
      if (typeof state !== "string") sessionStorage.removeItem(DRAFT_KEY);
      else sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Armazenamento bloqueado: só não há rascunho.
    }
  }, [draft, state]);
  // O foco acompanha a troca de etapa, mas não na chegada à página.
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step, state]);

  const set = <K extends LeadField>(field: K, value: LeadDraft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const flip = (field: "platforms" | "materials" | "integrations") => (value: string) =>
    set(field, draft[field].includes(value) ? draft[field].filter((item) => item !== value) : [...draft[field], value]);
  /** Tocar de novo na opção marcada não desfaz: são campos de escolha única. */
  const choose = (field: LeadField) => (value: string) => set(field, value as never);
  const leave = (field: LeadField) => () => {
    if (String(draft[field]).trim()) setErrors((current) => ({ ...current, ...checkLead(draft, [field]) }));
  };
  const errorOf = (field: LeadField) => (errors[field] ? texts[ERROR_TEXT[errors[field]]] : undefined);
  const go = (to: number) => {
    moved.current = true;
    setFailure("");
    setStep(to);
  };
  const focusFirst = (found: LeadErrors) => {
    const [first] = Object.keys(found);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`#lead-${first} input, #lead-${first}`)?.focus());
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending" || held) return;
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    const found = checkLead(draft, steps[step]);
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);
    if (!last) return go(step + 1);
    if (!canSend) return void location.assign(leadMail(email, draft, title));
    const turnstileToken = verified.current;
    if (!turnstileToken) return renew();
    setState("sending");
    setFailure("");
    try {
      const { enrichToken: token, confirmation } = await sendLead(leadBody(draft, {
        language, source, website, turnstileToken, elapsedMs: Date.now() - opened.current, prefilled: Boolean(prefilled) && prefilled === draft.service,
        referrer: document.referrer, query: new URLSearchParams(location.search),
      }));
      const at = new Date();
      const details = leadDetails(draft, service?.category);
      // O pedido já chegou: se o complemento falhar, não há por que alarmar quem enviou.
      if (token && details) await enrichLead({ token, ...details }).catch(() => {});
      moved.current = true;
      playCue("sail");
      setState({ name: draft.name, email: confirmation ? draft.email.trim() : "", at });
    } catch (error) {
      renew();
      setState("idle");
      const response = isAxiosError(error) ? error.response : undefined;
      const wrong: string[] = (response?.data?.fields ?? []).map(({ field }: { field: string }) => field);
      const at = steps.findIndex((fields) => fields.some((field) => wrong.includes(field)));
      if (at >= 0) {
        const found = Object.fromEntries(steps[at].filter((field) => wrong.includes(field)).map((field) => [field, field === "email" ? "email" : field === "jobUrl" ? "link" : field === "phone" ? "phone" : "required"])) as LeadErrors;
        setErrors(found);
        go(at);
        return focusFirst(found);
      }
      setFailure(response?.status === 429 ? texts.errorLimit : response?.status === 503 ? texts.unavailable : texts.errorSend);
    }
  };

  const title = project ? service?.title ?? (draft.service === "other" ? texts.serviceOther : texts.project) : texts.recruiter;
  if (typeof state !== "string") {
    const again = () => {
      setDraft({ ...EMPTY_LEAD, kind: draft.kind, name: draft.name, email: draft.email, company: draft.company });
      go(0);
      setState("idle");
    };
    return <SendOff texts={texts} receipt={state} locale={htmlLang(language)} onAgain={again} />;
  }

  const text = (field: "name" | "email" | "company" | "phone" | "jobUrl" | "serviceOther", name: string, props: object, optional = false) => (
    <Field id={`lead-${field}`} label={name} hint={optional ? texts.optional : undefined} error={errorOf(field)}>
      <Input {...wired(`lead-${field}`, errorOf(field))} name={field} value={draft[field]} onChange={({ target }) => set(field, target.value)} onBlur={leave(field)} aria-required={!optional} {...props} />
    </Field>
  );
  const long = (field: "description" | "message", name: string, optional = false) => (
    <Field id={`lead-${field}`} label={name} hint={optional ? texts.optional : undefined} error={errorOf(field)} count={`${draft[field].length}/${MAX_TEXT}`}>
      <textarea {...wired(`lead-${field}`, errorOf(field))} name={field} className="field-input" rows={5} maxLength={MAX_TEXT} value={draft[field]} onChange={({ target }) => set(field, target.value)} onBlur={leave(field)} aria-required={!optional} />
    </Field>
  );
  const chips = (field: LeadField, legend: string, options: { value: string; label: string }[]) => (
    <Choices key={field} name={field} legend={legend} hint={texts.optional} options={options} value={draft[field]} onChange={LISTS.includes(field) ? flip(field as "platforms") : choose(field)} />
  );
  const EXTRA = {
    platforms: () => chips("platforms", texts.platforms, PLATFORMS.map((value) => ({ value, label: value }))),
    materials: () => chips("materials", texts.materials, pick(texts, "material", MATERIALS)),
    integrations: () => chips("integrations", texts.integrations, pick(texts, "integration", INTEGRATIONS)),
    hasInfra: () => chips("hasInfra", texts.hasInfra, pick(texts, "infra", INFRA)),
  };
  const contact = (
    <div className="lead-pair">
      {text("name", texts.name, { autoComplete: "name", maxLength: 120 })}
      {text("email", texts.email, { type: "email", inputMode: "email", autoComplete: "email", maxLength: 254 })}
    </div>
  );
  const stepTitle = project ? [texts.stepService, texts.stepDetails, texts.stepContact][step] : texts.stepRole;

  return (
    <form ref={form} onSubmit={submit} noValidate className="lead">
      <div className="lead-kinds" role="group" aria-label={texts.title}>
        {(["project", "recruiter"] as const).map((kind) => (
          <button key={kind} type="button" aria-pressed={draft.kind === kind} onClick={() => { if (draft.kind !== kind) { set("kind", kind); setErrors({}); go(0); } }}>{texts[kind]}</button>
        ))}
      </div>

      {project && (
        <ol className="lead-progress" aria-label={texts.step.replace("{n}", String(step + 1)).replace("{total}", String(steps.length))}>
          {steps.map((_, index) => <li key={index} data-done={index <= step || undefined} />)}
        </ol>
      )}

      <div key={`${draft.kind}${step}`} className="lead-step">
        <header>
          <h2 ref={heading} tabIndex={-1} className="font-principal">{stepTitle}</h2>
          {project && step > 0 && service && (
            <p className="lead-chosen"><b>{service.title}</b>{service.facts.map(([name, value]) => <span key={name}>{name}: {value}</span>)}</p>
          )}
        </header>

        {project && step === 0 && (
          <>
            <Choices
              cards id="lead-service" name="service" legend={texts.stepService} error={errorOf("service")} value={draft.service} onChange={choose("service")}
              options={[
                ...services.map(({ sId, title: name, facts }) => ({ value: sId, label: name, hint: facts.map(([, value]) => value).join(", ") })),
                { value: "other", label: texts.serviceOther }, { value: "unknown", label: texts.serviceUnknown },
              ]}
            />
            {draft.service === "other" && text("serviceOther", texts.serviceOtherLabel, { maxLength: 160 })}
          </>
        )}
        {project && step === 1 && (
          <>
            {long("description", texts.idea)}
            {extrasFor(service?.category).map((extra) => EXTRA[extra]())}
            {chips("stage", texts.stage, pick(texts, "stage", STAGES))}
            {chips("deadline", texts.deadline, pick(texts, "deadline", DEADLINES))}
            {budget && chips("budgetRange", texts.budget, [
              ...budget.ranges.map((range) => ({ value: range.key, label: rangeLabel(range, budget.currency, texts, htmlLang(language)) })),
              { value: "unknown", label: texts.serviceUnknown },
            ])}
          </>
        )}
        {project && step === 2 && (
          <>
            {contact}
            <Choices name="preferredChannel" legend={texts.preferredChannel} value={draft.preferredChannel} onChange={choose("preferredChannel")} options={[{ value: "email", label: texts.email }, { value: "whatsapp", label: texts.phone }]} />
            <div className="lead-pair">
              {draft.preferredChannel === "whatsapp" && text("phone", texts.phone, { type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 40, placeholder: "+55 71" })}
              {text("company", texts.company, { autoComplete: "organization", maxLength: 160 }, true)}
            </div>
          </>
        )}
        {!project && (
          <>
            {contact}
            <div className="lead-pair">
              {text("company", texts.company, { autoComplete: "organization", maxLength: 160 }, true)}
              {text("jobUrl", texts.jobUrl, { type: "url", inputMode: "url", maxLength: 500, placeholder: "https://" }, true)}
            </div>
            {long("message", texts.message, true)}
          </>
        )}
      </div>

      <div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {last && <div ref={box} className="lead-check" />}
      {last && <p className="lead-privacy">{texts.privacy} <a href={`/watch/${language}/privacy#contact`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">{legalLinkLabel(language)}</a></p>}
      {last && !canSend && <p className="lead-privacy">{texts.unavailable}</p>}
      <p id="lead-held" role="status" className="lead-privacy empty:hidden">{held && state === "idle" ? texts[HELD_TEXT[check]] : ""}</p>
      <p role="alert" className="field-error empty:hidden">{failure}</p>
      <div className="lead-actions">
        {step > 0 && <button type="button" className="btn btn-quiet" onClick={() => go(step - 1)}><ArrowLeftIcon aria-hidden="true" /> {texts.back}</button>}
        <button type="submit" className="btn btn-primary" disabled={state === "sending" || held} aria-describedby={held ? "lead-held" : undefined}>
          {state === "sending" ? texts.sending : !last ? texts.next : canSend ? texts.send : texts.byEmail}
          {last ? <PaperPlaneTiltIcon aria-hidden="true" weight="bold" className="btn-icon" /> : <ArrowRightIcon aria-hidden="true" weight="bold" className="btn-icon" />}
        </button>
        {held && check === "failed" && <button type="button" className="btn btn-quiet" onClick={renew}><ArrowClockwiseIcon aria-hidden="true" /> {texts.checkRetry}</button>}
        {(failure || (held && (check === "click" || check === "failed"))) && <a href={leadMail(email, draft, title)} className="btn btn-quiet"><EnvelopeSimpleIcon aria-hidden="true" /> {texts.byEmail}</a>}
      </div>
    </form>
  );
}
