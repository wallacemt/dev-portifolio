import type { ContactTexts } from "@/services/contact-texts";
import { LeadForm, type LeadService } from "./LeadForm";
import { LEAD_ANCHOR } from "./request-link";

interface ContactPanelProps {
  texts: ContactTexts;
  services: LeadService[];
  facts: [string, string][];
  email: string;
  language: string;
  source: "contact" | "services" | "experience";
  /** Na página de contato, o título já está na abertura. */
  titled?: boolean;
}

/** O convite de um lado, o formulário do outro. */
export function ContactPanel({ texts, services, facts, email, language, source, titled }: ContactPanelProps) {
  return (
    <div id={LEAD_ANCHOR} className="contact-layout">
      <div className="contact-aside">
        {titled && (
          <>
            <h2 className="font-principal">{texts.title}</h2>
            <p className="text-pretty text-foreground/90 md:text-lg">{texts.description}</p>
          </>
        )}
        <dl className="contact-facts">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          <div><dt>{texts.email}</dt><dd><a href={`mailto:${email}`} className="link-line inline-flex min-h-11 items-center break-all">{email}</a></dd></div>
        </dl>
      </div>
      <LeadForm texts={texts} services={services} email={email} language={language} source={source} />
    </div>
  );
}
