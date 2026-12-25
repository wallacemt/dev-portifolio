import type { CSSProperties } from "react";
import {
  ArrowUpIcon,
  DiscordLogoIcon,
  EnvelopeSimpleIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  RobotIcon,
} from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { ownerGithubUsername } from "@/lib/axios";
import { htmlLang } from "@/lib/html-lang";
import { siteReleaseUrl, siteVersion } from "@/lib/version";
import { getOwner } from "@/services/ownerApi";
import { FOOTER_FALLBACK, getUiTexts, LANDING_FALLBACK, type FooterTexts, type LandingTexts } from "@/services/uiTexts";
import { getNavbarItems } from "@/services/utilisApi";
import { Away } from "./_components/away";
import { LocalClock } from "./_components/local-clock";
import { LitWindows } from "./_components/lit-windows";
import { SleepyCat } from "./_components/sleepy-cat";
import "./footer.css";

interface FooterProps {
  language: string;
}

const EMAIL = "wallacesantanak0@gmail.com";
const CONTACTS = [
  { href: `mailto:${EMAIL}`, icon: EnvelopeSimpleIcon, label: EMAIL },
  { href: "https://www.linkedin.com/in/wallacedev", icon: LinkedinLogoIcon, label: "LinkedIn" },
  { href: `https://github.com/${ownerGithubUsername}`, icon: GithubLogoIcon, label: "GitHub" },
  { href: "https://discord.com/users/715397662479745044", icon: DiscordLogoIcon, label: "Discord" },
];

/** Estrelas (x, y em %) e janelas acesas nos telhados (x, y no desenho). */
const STARS = [[5, 30], [13, 12], [22, 40], [31, 18], [39, 34], [47, 9], [58, 26], [66, 14], [74, 38], [83, 20], [91, 32], [96, 10]];
const ATTICS = [[60, 88], [214, 70], [352, 66], [640, 92], [806, 58], [974, 64], [1118, 80], [1262, 72], [1384, 88]];

/** Os telhados do outro lado da rua. Cada janela acesa é um dia com código. */
export default async function Footer({ language }: FooterProps) {
  // O rodapé está em todas as páginas: sem a API, ele continua de pé com o que não depende dela.
  const [menu, owner, fetched, landing] = await Promise.all([
    getNavbarItems(language).catch(() => null),
    getOwner(language).catch(() => null),
    getUiTexts<FooterTexts>("footer", language).catch(() => null),
    getUiTexts<LandingTexts>("landing", language).catch(() => null),
  ]);
  const texts = { ...FOOTER_FALLBACK, ...fetched };
  const cvLink = language === "pt" ? owner?.cvLinkPT : owner?.cvLinkEN;

  return (
    <footer className="roofs" data-away="">
      <Away />
      <div className="roofs-line" aria-hidden="true">
        {STARS.map(([x, y], index) => <i key={x} className="roofs-star" style={{ left: `${x}%`, top: `${y}%`, "--n": index } as CSSProperties} />)}
        <span className="roofs-moon" />
        <span className="roofs-smoke"><i /><i /><i /></span>
        <svg viewBox="0 0 1440 120" preserveAspectRatio="xMidYMax slice">
          <path
            fill="currentColor"
            d="M0 120V74h64l10-8h96l10 8h34V52h12V30h10v22h46l66-26 66 26v22h70v-8h110l12-14h84l12 14h40V44h60l52-22 52 22h60v30h58V58h20V40h34v18h20v16h70l70-28 70 28h62V60h90v14h40V50h26V38h8v12h50v24h98v46Z"
          />
          <g stroke="currentColor" strokeWidth="2.5" fill="none">
            <path d="M516 66V22m-15 6h30m-24 9h18M1212 60V20m-15 6h30m-24 9h18" />
            <path d="M0 40Q260 62 516 30T1212 28T1440 34" strokeWidth="1.2" opacity=".7" />
          </g>
          {ATTICS.map(([x, y], index) => <rect key={x} className="roofs-attic" x={x} y={y} width="11" height="14" rx="1.5" style={{ "--n": index } as CSSProperties} />)}
        </svg>
      </div>

      <div className="roofs-body">
        <div className="roofs-inner">
          <LitWindows username={ownerGithubUsername} texts={texts} locale={htmlLang(language)} />

          <div className="roofs-columns">
            <div>
              <p className="roofs-name font-principal">{owner?.name ?? "Wallace Santana"}</p>
              {owner && <p className="mt-2 text-foreground/80">{owner.occupation}</p>}
              <p className="mt-1 text-foreground/80">{texts.location} <LocalClock locale={htmlLang(language)} /></p>
              {cvLink && <a href={cvLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-5">{owner?.buttons.curriculo}</a>}
            </div>
            {menu && (
              <nav aria-label={texts.pages}>
                <p className="roofs-label">{texts.pages}</p>
                <ul>
                  {menu.itens.map(({ name, path }) => (
                    <li key={path}><Link href={path === "/" ? `/watch/${language}` : `/watch/${language}${path}`} className="roofs-link">{name}</Link></li>
                  ))}
                </ul>
              </nav>
            )}
            <div>
              <p className="roofs-label">{texts.contact}</p>
              <ul>
                {CONTACTS.map(({ href, icon: Icon, label }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="roofs-link">
                      <Icon size={20} aria-hidden="true" /> {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="night">
            {/* Homenagem ao Olavo. */}
            <figure className="keepsake">
              <Image src="/life/olavo.webp" alt="" width={560} height={840} sizes="(max-width: 639px) 96px, 150px" />
              <figcaption className="font-principal">Olavo</figcaption>
            </figure>
            <SleepyCat label={landing?.petCat ?? LANDING_FALLBACK.petCat} />
            <div>
              <p className="night-words font-principal">{texts.goodnight}</p>
              <Link href={`/watch/${language}`} className="btn btn-quiet">{texts.backToTop} <ArrowUpIcon aria-hidden="true" /></Link>
            </div>
          </div>

          <div className="roofs-end">
            <p>
              © {new Date().getFullYear()} {owner?.name ?? "Wallace Santana"}{" "}
              <a href={siteReleaseUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">v{siteVersion}</a>
            </p>
            <p>{texts.privacy}</p>
            <Link href="/owner" aria-label="Owner" className="grid size-11 place-items-center opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100">
              <RobotIcon size={20} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
