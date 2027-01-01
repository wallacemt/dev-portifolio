import { isSupportedLanguage, type SupportedLanguage } from "./geo-language";

const LABELS: Record<SupportedLanguage, string> = {
  pt: "Política de privacidade e termos",
  en: "Privacy policy and terms",
  es: "Política de privacidad y términos",
  fr: "Politique de confidentialité et conditions",
  it: "Informativa sulla privacy e condizioni",
  ja: "プライバシーポリシーと利用条件",
  ko: "개인정보 처리방침 및 이용 약관",
  zh: "隐私政策与使用条款",
};

export const legalLinkLabel = (language: string): string => LABELS[isSupportedLanguage(language) ? language : "en"];
