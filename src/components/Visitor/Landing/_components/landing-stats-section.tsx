"use client";
import type { CSSProperties } from "react";
import { htmlLang } from "@/lib/html-lang";
import { Formation } from "@/types/formations";
import { useFormations } from "../../Formations/useFormations";
import { FormationStats } from "../../Formations/_components/formation-stats";

interface LandingStatsSectionProps {
  formations: Formation[];
  texts: {
    formations: string;
    studyHours: string;
    institution: string;
    certificaos: string;
  };
  language: string;
}

export function LandingStatsSection({ formations, texts, language }: LandingStatsSectionProps) {
  const { getFormationStats } = useFormations();

  return (
    <div className="act [&>dl]:mb-0 [&>dl]:gap-y-2 [&_dd]:text-[clamp(1.9rem,min(4.4vw,7svh),3.6rem)] [&_dd]:leading-none" style={{ "--i": 8 } as CSSProperties}>
      <FormationStats stats={getFormationStats(formations)} texts={{ stats: texts }} locale={htmlLang(language)} />
    </div>
  );
}
