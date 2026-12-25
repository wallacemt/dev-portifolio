"use client";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Language } from "@/types/utilis";
import { useLanguage } from "@/contexts/LanguageContext";
import { Flag } from "./flag";

interface LanguageSelectorProps {
  translations: {
    [key: string]: Language;
  };
}

export const LanguageSelector = ({ translations }: LanguageSelectorProps) => {
  const { language, setLenguage } = useLanguage();
  const current = language in translations ? language : "pt";
  const name = translations[current]?.nativeName;
  return (
    <Select value={current} onValueChange={setLenguage}>
      <SelectTrigger
        aria-label={`Language: ${name}`}
        data-tip={name}
        className="rounded-full border border-[#fbf3e833] bg-transparent px-3 transition-colors duration-500 hover:border-[#ffb86599]"
      >
        <SelectValue><Flag code={current} /></SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-0">
        {Object.entries(translations).map(([code, { nativeName }]) => (
          <SelectItem key={code} value={code} textValue={nativeName} aria-label={nativeName} lang={code} data-tip={nativeName} className="min-h-9 cursor-pointer">
            <Flag code={code} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
