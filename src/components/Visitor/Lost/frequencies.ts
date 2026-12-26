import { SITE_PAGES, type SitePage } from "@/lib/seo-texts";
import { STATION } from "../Radio/station";

/** Fora da faixa do rádio: 404 com o ponto no lugar de uma frequência. */
export const NOWHERE = 40.4;
const STEP = 3.3;

/** Cada página do site é uma estação; o início fica na frequência da rádio. */
export const FREQUENCIES = (Object.keys(SITE_PAGES) as SitePage[]).map((page, index) => ({ page, mhz: Math.round((STATION.mhz + index * STEP) * 10) / 10 }));
