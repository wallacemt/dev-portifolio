"use client";
import Image from "@/components/Visitor/Photo";
import Link from "next/link";
import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { LandingTexts } from "@/services/uiTexts";
import type { SkillWithCount } from "@/utilis/skill-project-count";
import { isSoundOn, pluckNote } from "../../Hero/scene-audio";
import { SectionHeading } from "./section-heading";
import "../scenes.css";

interface SkillsHighlightsSectionProps {
  texts: LandingTexts;
  skills: SkillWithCount[];
}

/** Escala pentatônica: qualquer sequência de cordas soa bem. */
const SCALE = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const RING_MS = 1100;

interface Ring {
  start: number;
  /** Onde a corda foi puxada, de 0 a 100, e com que força. */
  x: number;
  force: number;
}

/** Cada tecnologia é uma corda: quanto mais projetos, mais grave, mais grossa e mais longe vai a conta de âmbar. */
export function SkillsHighlightsSection({ skills, texts }: SkillsHighlightsSectionProps) {
  const { language } = useLanguage();
  const board = useRef<HTMLUListElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const rings = useRef(new Map<number, Ring>());
  const frame = useRef(0);
  const last = useRef<{ y: number; time: number } | null>(null);
  const most = Math.max(...skills.map(({ count }) => count));

  const ring = useCallback((index: number, x: number, force: number) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rings.current.set(index, { start: performance.now(), x, force });
    const draw = (now: number) => {
      frame.current = 0;
      for (const [i, { start, x, force }] of rings.current) {
        const t = Math.max(0, now - start) / 1000;
        const done = t * 1000 > RING_MS;
        const bend = done ? 0 : force * Math.exp(-t * 4.2) * Math.cos(t * 2 * Math.PI * 13);
        paths.current[i]?.setAttribute("d", `M0 20Q${x} ${20 + bend * 2} 100 20`);
        if (done) rings.current.delete(i);
      }
      if (rings.current.size) frame.current = requestAnimationFrame(draw);
    };
    frame.current ||= requestAnimationFrame(draw);
  }, []);

  const play = (index: number, x: number, force: number, pressed: boolean) => {
    ring(index, x, force);
    if (pressed || isSoundOn()) pluckNote(SCALE[index % SCALE.length], pressed ? 0.22 : 0.12);
  };

  // Ao entrar em cena, um arpejo passa pelas cordas.
  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      paths.current.forEach((_, index) => timers.push(setTimeout(() => ring(index, 30, 9), 900 + index * 90)));
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [ring]);

  const stringAt = (index: number, clientX: number) => {
    const box = paths.current[index]?.ownerSVGElement?.getBoundingClientRect();
    if (!box) return null;
    const x = ((clientX - box.left) / box.width) * 100;
    return x < 0 || x > 100 ? null : { x, y: box.top + box.height / 2 };
  };

  // O mouse é o arco: toda corda que ele cruza soa, na força da passada.
  const sweep = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const before = last.current;
    last.current = { y: event.clientY, time: event.timeStamp };
    if (!before) return;
    const speed = Math.abs(event.clientY - before.y) / Math.max(1, event.timeStamp - before.time);
    skills.forEach((_, index) => {
      const at = stringAt(index, event.clientX);
      if (at && before.y < at.y !== event.clientY < at.y) play(index, at.x, Math.min(15, 5 + speed * 6), false);
    });
  };

  return (
    <>
      <SectionHeading title={texts.skillsTitle} description={texts.skillsDescription} action={{ href: `/watch/${language}/skills`, label: texts.viewAll }} />

      <ul ref={board} className="strings-board" onPointerMove={sweep} onPointerLeave={() => { last.current = null; }}>
        {skills.map(({ skill, count }, index) => {
          const noun = count === 1 ? texts.projectSingular : texts.projectPlural;
          return (
            <li
              key={skill.id}
              className="string-row act"
              style={{ "--i": 3 + index * 0.6 } as CSSProperties}
              onPointerDown={(event) => {
                const at = stringAt(index, event.clientX);
                if (at) play(index, at.x, 13, true);
              }}
            >
              <Link href={`/watch/${language}/projects?tech=${encodeURIComponent(skill.title)}`} aria-label={`${skill.title}, ${count} ${noun}`} className="string-name">
                <span className="string-peg"><Image src={skill.image} alt="" width={22} height={22} /></span>
                <span className="truncate">{skill.title}</span>
              </Link>
              <span className="string-line" aria-hidden="true" style={{ "--at": `${(count / most) * 88}%`, "--thick": `${2.6 - (index / skills.length) * 1.7}px` } as CSSProperties}>
                <svg viewBox="0 0 100 40" preserveAspectRatio="none">
                  <path ref={(el) => { paths.current[index] = el; }} d="M0 20Q50 20 100 20" vectorEffect="non-scaling-stroke" />
                </svg>
                <i />
              </span>
              <span className="string-count" aria-hidden="true">{count} <span>{noun}</span></span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
