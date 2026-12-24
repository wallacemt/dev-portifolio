"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import GitHubCalendar, { type Activity } from "react-github-calendar";
import type { FooterTexts } from "@/services/uiTexts";

const SIZE = 15;
const GAP = 6;
const THEME = { dark: ["#1f0f40", "#8a4c33", "#c47338", "#f5a54c", "#ffe0a3"] };

/** Fachada com uma janela por dia. Mostra as semanas mais recentes que cabem na largura. */
export function LitWindows({ username, texts, locale }: { username: string; texts: FooterTexts; locale: string }) {
  const wall = useRef<HTMLDivElement>(null);
  const [weeks, setWeeks] = useState(0);

  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWeeks(Math.min(53, Math.floor((entry.contentRect.width + GAP) / (SIZE + GAP)))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const months = useMemo(
    () => Array.from({ length: 12 }, (_, month) => new Date(Date.UTC(2024, month, 1)).toLocaleDateString(locale, { month: "short", timeZone: "UTC" })),
    [locale],
  );
  /** A última semana quase sempre está incompleta: a conta parte do domingo dela. */
  const latest = (days: Activity[]) => {
    const today = days.at(-1);
    if (!today) return days;
    return days.slice(-((weeks - 1) * 7 + new Date(`${today.date}T00:00:00Z`).getUTCDay() + 1));
  };

  return (
    <figure className="windows">
      <figcaption>{texts.windows}</figcaption>
      <div ref={wall} className="windows-wall">
        {weeks > 0 && (
          <GitHubCalendar
            username={username}
            blockSize={SIZE}
            blockMargin={GAP}
            blockRadius={2}
            fontSize={13}
            colorScheme="dark"
            theme={THEME}
            hideColorLegend
            transformData={latest}
            transformTotalCount={false}
            errorMessage={texts.calendarError}
            labels={{ months, totalCount: texts.contributions }}
          />
        )}
      </div>
    </figure>
  );
}
