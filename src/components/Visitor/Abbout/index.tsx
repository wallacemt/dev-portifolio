import type { CSSProperties } from "react";
import { getPortraits } from "@/services/portraits";
import { getUiTexts, LANDING_FALLBACK, type LandingTexts } from "@/services/uiTexts";
import type { OwnerResponse } from "@/types/owner";
import { Portrait } from "./Portrait";
import "./about.css";

interface AbboutProps {
  owner: OwnerResponse;
  language: string;
}

/** Se a API falhar ou ainda não tiver as fotos, valem as que vêm no site. */
const BUILT_IN = [
  ["violino", "portraitViolin"],
  ["fones", "portraitHeadphones"],
  ["sombra", "portraitShadow"],
  ["laje", "portraitRooftop"],
  ["maos", "portraitHands"],
  ["quarto", "portraitRoom"],
  ["poltrona", "portraitArmchair"],
  ["janela", "portraitWindow"],
  ["cobre", "portraitCopper"],
] as const;

/** Quem é a pessoa por trás do código. O cargo e os botões ficam no hero; aqui não se repetem. */
export async function Abbout({ owner, language }: AbboutProps) {
  const texts = { ...LANDING_FALLBACK, ...(await getUiTexts<LandingTexts>("landing", language).catch(() => null)) };
  const saved = await getPortraits(language).catch(() => []);
  const photos = saved.length
    ? saved.map(({ url, alt }) => ({ src: url, alt }))
    : BUILT_IN.map(([photo, key]) => ({ src: `/landing/retrato-${photo}.jpg`, alt: texts[key].replace("{name}", owner.name) }));
  // O primeiro parágrafo diz o mesmo que o hero; só aparece quando é o único.
  const paragraphs = (owner.about ?? "").split(/\n+/).map((text) => text.trim()).filter(Boolean);
  const rest = paragraphs.length > 1 ? paragraphs.slice(1) : paragraphs;
  return (
    <div className="about">
      <Portrait
        photos={photos}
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
