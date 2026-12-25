import type { CSSProperties, ReactNode } from "react";
import { getPageTexts, getUiTexts } from "@/services/uiTexts";
import { SCENE_FALLBACK, type HeroTexts } from "../Hero/scene-texts";
import { salvadorHour } from "../Hero/scene-time";
import { Panel } from "../Landing/stage";
import type { Cue } from "../Radio/cues";
import type { PlaceName } from "./places";
import { PlaceScene } from "./PlaceScene";
import "./pages.css";

interface PageHeroProps {
  language: string;
  title: string;
  description?: string;
  place: PlaceName;
  cue: Cue;
  /** Tela de fechamento: o mesmo cuidado da abertura, com título de seção. */
  closing?: boolean;
  children?: ReactNode;
}

/** Tela com um lugar pintado de ponta a ponta. Abre as páginas internas e, com `closing`, também as encerra. */
export async function PageHero({ language, title, description, place, cue, closing, children }: PageHeroProps) {
  const [{ roomLight }, hero] = await Promise.all([getPageTexts(language), getUiTexts<HeroTexts>("hero", language).catch(() => null)]);
  const { violin, cat } = { ...SCENE_FALLBACK, ...hero?.scene };
  const Title = closing ? "h2" : "h1";
  return (
    <Panel bleed top={!closing} cue={cue}>
      <div className="page-hero" data-place={place} data-closing={closing}>
        <PlaceScene place={place} hour={salvadorHour()} labels={{ violin, cat, roomLight }} priority={!closing} />
        <div className="page-hero-text">
          <Title className="panel-title font-principal text-foreground">
            <span className="mask"><span className="act act-title block origin-bottom-left">{title}</span></span>
          </Title>
          {description && <p className="act max-w-xl text-pretty text-foreground/90 md:text-lg" style={{ "--i": 2 } as CSSProperties}>{description}</p>}
          {children}
        </div>
      </div>
    </Panel>
  );
}

/** Enquanto a página chega: só o espaço, sem caixas piscando. `page-top` já deixa o topo no lugar final. */
export const PageWaiting = () => <div className="page-top min-h-[100svh] animate-pulse bg-[linear-gradient(transparent,#2d105940,transparent)]" aria-busy="true" />;
