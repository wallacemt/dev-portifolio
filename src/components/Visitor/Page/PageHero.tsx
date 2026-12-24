import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { LivingImage } from "../Living/LivingImage";
import { Panel } from "../Landing/stage";
import type { Cue } from "../Radio/cues";
import "./pages.css";

interface PageHeroProps {
  title: string;
  description?: string;
  /** `mask` faz a pintura se mexer (Living/LivingImage). */
  art: { src: string; mask?: string; className?: string };
  cue: Cue;
  children?: ReactNode;
}

/** Abertura das páginas internas: a pintura ou foto do lugar, o título e o som dele. */
export function PageHero({ title, description, art, cue, children }: PageHeroProps) {
  const picture = { src: art.src, alt: "", sizes: "100vw", priority: true };
  return (
    <Panel bleed free cue={cue}>
      <div className={`page-hero ${art.className ?? ""}`}>
        <div className="page-hero-art" aria-hidden="true">
          {art.mask ? <LivingImage {...picture} mask={art.mask} /> : <Image {...picture} alt="" fill quality={85} />}
        </div>
        <div className="page-hero-text">
          <h1 className="panel-title font-principal text-foreground">
            <span className="mask"><span className="act act-title block origin-bottom-left">{title}</span></span>
          </h1>
          {description && <p className="act max-w-xl text-pretty text-foreground/90 md:text-lg" style={{ "--i": 2 } as CSSProperties}>{description}</p>}
          {children}
        </div>
      </div>
    </Panel>
  );
}

/** Enquanto a página chega: só o espaço, sem caixas piscando. */
export const PageWaiting = () => <div className="min-h-[100svh] animate-pulse bg-[linear-gradient(transparent,#2d105940,transparent)]" aria-busy="true" />;
