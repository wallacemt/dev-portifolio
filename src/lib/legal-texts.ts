import { isSupportedLanguage, type SupportedLanguage } from "./geo-language";
import { enLegal } from "./legal/en";
import { esLegal } from "./legal/es";
import { frLegal } from "./legal/fr";
import { itLegal } from "./legal/it";
import { jaLegal } from "./legal/ja";
import { koLegal } from "./legal/ko";
import { ptLegal } from "./legal/pt";
import { zhLegal } from "./legal/zh";
import type { LegalText } from "./legal/types";

export { LEGAL_SECTION_IDS } from "./legal/types";
export type { LegalBlock, LegalSection, LegalSectionId, LegalText } from "./legal/types";

const TEXTS: Record<SupportedLanguage, LegalText> = {
  pt: ptLegal,
  en: enLegal,
  es: esLegal,
  fr: frLegal,
  it: itLegal,
  ja: jaLegal,
  ko: koLegal,
  zh: zhLegal,
};

export const legalTexts = (language: string): LegalText =>
  TEXTS[isSupportedLanguage(language) ? language : "en"];
