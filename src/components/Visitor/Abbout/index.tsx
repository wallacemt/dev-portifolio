import type { CSSProperties } from "react";
import { getUiTexts, LANDING_FALLBACK, type LandingTexts } from "@/services/uiTexts";
import type { OwnerResponse } from "@/types/owner";
import { Portrait } from "./Portrait";
import "./about.css";

interface AbboutProps {
  owner: OwnerResponse;
  language: string;
}

/** Quem é a pessoa por trás do código. O cargo e os botões ficam no hero; aqui não se repetem. */
export async function Abbout({ owner, language }: AbboutProps) {
  const texts = { ...LANDING_FALLBACK, ...(await getUiTexts<LandingTexts>("landing", language).catch(() => null)) };
  // O primeiro parágrafo diz o mesmo que o hero; só aparece quando é o único.
  const paragraphs = (owner.about ?? "").split(/\n+/).map((text) => text.trim()).filter(Boolean);
  const rest = paragraphs.length > 1 ? paragraphs.slice(1) : paragraphs;
  return (
    <div className="about">
      <Portrait
        photos={[
          // A primeira tem as cordas que tocam.
          ["violino", texts.portraitViolin],
          ["fones", texts.portraitHeadphones],
          ["sombra", texts.portraitShadow],
          ["laje", texts.portraitRooftop],
          ["maos", texts.portraitHands],
          ["quarto", texts.portraitRoom],
          ["poltrona", texts.portraitArmchair],
          ["janela", texts.portraitWindow],
          ["cobre", texts.portraitCopper],
        ].map(([photo, alt]) => ({ src: `/landing/retrato-${photo}.jpg`, alt: alt.replace("{name}", owner.name) }))}
        stringsTip={texts.pluckString}
        photoLabel={texts.photo}
        pauseLabel={texts.photosPause}
        playLabel={texts.photosPlay}
      />
      <div className="about-text">
        <h2 className="panel-title font-principal">
          <span className="mask"><span className="act act-title block origin-bottom-left">{texts.aboutTitle}</span></span>
        </h2>
        <p className="act about-lead font-principal" style={{ "--i": 3 } as CSSProperties}>{owner.manifesto || texts.aboutLead}</p>
        {rest.map((text) => (
          <p key={text} className="act text-pretty leading-relaxed text-foreground/85" style={{ "--i": 4 } as CSSProperties}>{text}</p>
        ))}
      </div>
    </div>
  );
}
