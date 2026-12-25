import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, ReactNode } from "react";
import { htmlLang } from "@/lib/html-lang";
import { monthLabel } from "@/lib/months";
import type { LandingTexts } from "@/services/uiTexts";
import type { Badge, Certification, CertificationTexts } from "@/types/badges";
import { MedalPull, SealPull } from "./pull";
import { SectionHeading } from "./section-heading";
import "../career.css";

interface AwardsSectionProps {
  certifications: Certification[];
  badges: Badge[];
  texts: LandingTexts;
  certificationTexts: CertificationTexts;
  badgesTitle: string;
  language: string;
  /** Na página de formação já está tudo à vista. */
  complete?: boolean;
}

/** Fitas do Bonfim. */
const CLOTHS = ["#c51b68", "#ffc23d", "#1f62cf", "#1f8f5a"];

/** "AWS Academy Graduate - Cloud Developing": o que distingue o selo vem depois do traço. */
function sealName(title: string) {
  const [program, ...rest] = title.trim().split(/\s+[-–]\s+/);
  return rest.length ? { name: rest.join(" - "), program } : { name: program, program: "" };
}

function Credential({ href, className, style, children }: { href?: string | null; className: string; style?: CSSProperties; children: ReactNode }) {
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} style={style}>{children}</a>
  ) : (
    <div className={className} style={style}>{children}</div>
  );
}

/** Certificações penduradas em fitas do Bonfim, como na grade da igreja; embaixo, os demais selos. */
export function AwardsSection({ certifications, badges, texts, certificationTexts, badgesTitle, language, complete }: AwardsSectionProps) {
  const locale = htmlLang(language);
  const note = ({ status, issueDate, targetDate, expirationDate }: Certification) => {
    if (status && status !== "obtained") {
      return [certificationTexts.status?.[status], targetDate && certificationTexts.target?.replace("{date}", monthLabel(targetDate, locale))].filter(Boolean).join(", ");
    }
    return [issueDate && monthLabel(issueDate, locale), expirationDate && texts.validUntil.replace("{date}", monthLabel(expirationDate, locale))].filter(Boolean).join(", ");
  };

  return (
    <>
      <SectionHeading title={certificationTexts.title} description={certificationTexts.description} action={complete ? undefined : { href: `/watch/${language}/formation`, label: texts.viewAll }} />

      {certifications.length > 0 && (
        <div className="medals">
          <ul className="rail" data-lenis-prevent-horizontal>
            {certifications.map((item, index) => (
              <li key={item.id} className="act" style={{ "--i": 3 + index } as CSSProperties}>
                <Credential href={item.credentialUrl} className="medal" style={{ "--cloth": CLOTHS[index % CLOTHS.length], "--drop": [1, 1.5, 1.2, 1.4][index % 4], "--n": index } as CSSProperties}>
                  <MedalPull image={item.badgeImageUrl || null} />
                  <span className="medal-text">
                    <span className="medal-title">{item.title.trim()}</span>
                    <span className="medal-note">{note(item)}</span>
                    {item.credentialUrl && <span className="medal-check">{texts.verify} <ArrowUpRightIcon aria-hidden="true" weight="bold" /></span>}
                  </span>
                </Credential>
              </li>
            ))}
          </ul>
        </div>
      )}

      {badges.length > 0 && (
        <div className="act" style={{ "--i": 7 } as CSSProperties}>
          <h3 className="mb-3 font-semibold text-roxo100">{badgesTitle}</h3>
          <ul className="rail seals" data-lenis-prevent-horizontal>
            {badges.map((badge) => {
              const { name, program } = sealName(badge.title);
              return (
              <li key={badge.id}>
                <Credential href={badge.badgeUrl} className="seal">
                  <SealPull image={badge.imageUrl} />
                  <span>
                    <span className="seal-title">{name}</span>
                    <span className="seal-note">{program || badge.issuer}, {monthLabel(badge.issueDate, locale)}</span>
                  </span>
                </Credential>
              </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
