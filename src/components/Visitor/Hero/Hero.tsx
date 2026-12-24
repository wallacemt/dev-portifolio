import { ArrowDownIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { getWeather } from "@/services/weather";
import { getUiTexts } from "@/services/uiTexts";
import type { OwnerResponse } from "@/types/owner";
import { HeroScene } from "./HeroScene";
import { Ribbon } from "./Ribbon";
import { SCENE_FALLBACK, type HeroTexts } from "./scene-texts";
import { salvadorHour } from "./scene-time";
import styles from "./hero.module.css";

export async function Hero({ owner, language }: { owner: OwnerResponse; language: string }) {
  const [texts, weather] = await Promise.all([getUiTexts<HeroTexts>("hero", language).catch(() => null), getWeather()]);
  const cvLink = language === "pt" ? owner.cvLinkPT : owner.cvLinkEN;
  const { availability } = owner;
  const openTo = availability?.openTo?.map((kind) => texts?.openTo[kind]).filter(Boolean).join(", ");

  return (
    <HeroScene texts={{ ...SCENE_FALLBACK, ...texts?.scene }} initialHour={salvadorHour()} initialWeather={weather} name={owner.name}>
      <div className={styles.copy}>
        <h1 className="font-principal">
          {/* Cada palavra recebe a sua, vinda da cortina de abertura. */}
          {owner.name.split(" ").map((word, i) => <span key={i}>{i > 0 && " "}<span data-word>{word}</span></span>)}
        </h1>
        <Ribbon color="rosa">{owner.tagline || owner.occupation}</Ribbon>
        {texts && availability && (
          <Ribbon color="amarela">{texts.availability[availability.status]}</Ribbon>
        )}
        {availability && availability.status !== "unavailable" && openTo && <Ribbon color="azul">{openTo}</Ribbon>}
        <div className={styles.actions}>
          <a href="#projetos" className="btn btn-primary">
            {owner.buttons.project}
            <ArrowDownIcon aria-hidden="true" weight="bold" className="btn-icon" />
          </a>
          {texts && <a href="#contato" className="btn btn-outline">{texts.cta}</a>}
          {cvLink && (
            <Link href={cvLink} target="_blank" className="btn btn-quiet">
              {owner.buttons.curriculo}
            </Link>
          )}
        </div>
      </div>
    </HeroScene>
  );
}
