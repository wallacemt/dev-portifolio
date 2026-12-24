"use client";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Language } from "@/types/utilis";
import { useLanguage } from "@/contexts/LanguageContext";

interface LanguageSelectorProps {
  translations: {
    [key: string]: Language;
  };
}

export const LanguageSelector = ({ translations }: LanguageSelectorProps) => {
  const { language, setLenguage } = useLanguage();
  return (
    <Select value={language} onValueChange={setLenguage} defaultValue={language}>
      <SelectTrigger
        aria-label="Language"
        className="w-[74px] rounded-full border border-[#fbf3e833] bg-transparent px-3 text-sm transition-colors duration-500 hover:border-[#ffb86599]"
      >
        <SelectValue placeholder="PT" defaultValue={language in translations ? language : "pt"} />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(translations).map(([code, lang]) => (
          <SelectItem key={lang.nativeName} value={code} className="capitalize">
            {code.toUpperCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
