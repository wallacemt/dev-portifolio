import type { CSSProperties } from "react";
import { Tally } from "../../Landing/_components/tally";

interface FormationStatsProps {
  stats: {
    total: number;
    totalWorkload: number;
    typesCount: number;
    institutionsCount: number;
    certificatesCount: number;
  };
  texts: {
    stats: {
      formations: string;
      studyHours: string;
      institution: string;
      certificaos: string;
    };
  };
  locale: string;
}

export function FormationStats({ stats, texts, locale }: FormationStatsProps) {
  const statsData = [
    { value: stats.total, label: texts.stats.formations },
    { value: stats.totalWorkload, label: texts.stats.studyHours, suffix: "h" },
    { value: stats.institutionsCount, label: texts.stats.institution },
    { value: stats.certificatesCount, label: texts.stats.certificaos },
  ];

  return (
    <dl className="mb-12 grid grid-cols-2 gap-y-10 md:grid-cols-4 md:divide-x md:divide-border">
      {statsData.map(({ value, label, suffix }, index) => (
        <div key={label} className="flex flex-col-reverse justify-end gap-2 md:px-8 md:first:pl-0" style={{ "--i": 8 + index } as CSSProperties}>
          <dt className="text-sm text-foreground/75">{label}</dt>
          <dd className="font-principal text-5xl whitespace-nowrap text-foreground md:text-6xl">
            <Tally value={value} locale={locale} delay={450 + index * 160} />
            {suffix}
          </dd>
        </div>
      ))}
    </dl>
  );
}
