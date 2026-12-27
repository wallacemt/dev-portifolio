"use client";
import Image from "@/components/Visitor/Photo";
import type { CSSProperties } from "react";
import { ShoreLife } from "../Living/Life";
import { LivingImage } from "../Living/LivingImage";
import { VIEW, viewMask } from "./scene.config";
import styles from "./hero.module.css";

const QUALITY = 85;
/** Em tela cheia a paisagem passa da tela: sobra para olhar para os lados. */
const WIDE = "(max-aspect-ratio: 3/2) 174vh, 116vw";
/** Chuva traz mais vento e mar mais agitado. */
const AIR = { clear: { wind: 1 }, rain: { wind: 1.7 } };
/** Estrelas que piscam sobre as pintadas, em % da paisagem. */
const STARS = [[9, 9], [18, 22], [27, 6], [35, 17], [44, 9], [74, 7], [83, 20], [91, 10], [69, 30], [14, 33]];

interface Air {
  /** 0 = dia, 1 = noite. */
  night: number;
  /** 0 a 1: o pôr do sol por cima do dia. */
  sunset: number;
  raining: boolean;
}

/** A vista da janela. Só a versão da hora: até ela carregar, vale a janela pintada no quarto. */
export function Landscape({ night, sunset, raining, sizes, onReady }: Air & { sizes: string; onReady?: () => void }) {
  const sky = raining ? "rain" : "clear";
  const image = { motion: AIR[sky], alt: "", loading: "eager" as const, fetchPriority: "high" as const, sizes, quality: QUALITY, onLoad: onReady };
  return (
    <>
      {/* A opacidade fica na camada: na imagem e na animação, a noite contaria duas vezes. */}
      {night < 1 && sunset < 1 && <LivingImage src={VIEW.day[sky]} mask={viewMask("day", sky)} {...image} />}
      {sunset > 0 && (
        <span className={styles.outside} style={{ opacity: sunset }}>
          <LivingImage src={VIEW.sunset[sky]} mask={viewMask("sunset", sky)} {...image} />
        </span>
      )}
      {night > 0 && (
        <span className={`${styles.outside} ${styles.night}`}>
          <LivingImage src={VIEW.night[sky]} mask={viewMask("night", sky)} {...image} />
        </span>
      )}
      <span className={styles.shore}><ShoreLife quiet={raining || night > 0.5} /></span>
      <span className={styles.lighthouse} />
      {night > 0 && !raining && (
        <span className={styles.stars}>
          {STARS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, "--i": i } as CSSProperties} />)}
          <b />
        </span>
      )}
    </>
  );
}

/** A vista em tela cheia, dentro de `WindowView`. */
export const Outside = (air: Air) => (
  <div className={styles.outside} style={{ "--night": air.night } as CSSProperties}><Landscape {...air} sizes={WIDE} /></div>
);

/** A mesma paisagem parada, para os lados de `WindowView`. */
export function Flank({ night, sunset, raining }: Air) {
  const sky = raining ? "rain" : "clear";
  return (
    <>
      {night < 1 && sunset < 1 && <Image src={VIEW.day[sky]} alt="" fill sizes={WIDE} quality={QUALITY} />}
      {sunset > 0 && <Image src={VIEW.sunset[sky]} alt="" fill sizes={WIDE} quality={QUALITY} style={{ opacity: sunset }} />}
      {night > 0 && <Image src={VIEW.night[sky]} alt="" fill sizes={WIDE} quality={QUALITY} className={styles.night} />}
    </>
  );
}
