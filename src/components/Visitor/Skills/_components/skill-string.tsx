"use client";
import Image from "@/components/Visitor/Photo";
import Link from "next/link";
import { useRef } from "react";
import type { Skill } from "@/types/skills";
import { isSoundOn, pluckNote } from "../../Hero/scene-audio";

/** Pentatônica, como nas cordas da landing. */
const SCALE = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];

interface SkillStringProps {
  skill: Skill;
  note: number;
  usage: { label: string; href: string } | null;
}

/** Uma corda: o ponteiro que passa a faz vibrar, o clique toca e abre os detalhes. */
export function SkillString({ skill, note, usage }: SkillStringProps) {
  const string = useRef<SVGPathElement>(null);
  const pluck = (volume: number) => {
    if (volume > 0.1 || isSoundOn()) pluckNote(SCALE[note % SCALE.length], volume);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    string.current?.animate(
      { transform: [1, -0.8, 0.62, -0.48, 0.36, -0.26, 0.18, -0.1, 0.02].map((bend) => `scaleY(${bend})`), opacity: [1, 1, 0] },
      { duration: 900, easing: "ease-out" },
    );
  };
  return (
    <details className="skill" name="skill" onPointerEnter={({ pointerType }) => pointerType === "mouse" && pluck(0.07)}>
      <summary onClick={() => pluck(0.2)}>
        <span className="string-peg"><Image src={skill.image} alt="" width={22} height={22} /></span>
        <span className="skill-name">{skill.title}</span>
        {usage && <span className="text-sm text-foreground/75">{usage.label}</span>}
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10H100" vectorEffect="non-scaling-stroke" /><path ref={string} d="M0 10Q50 22 100 10" vectorEffect="non-scaling-stroke" /></svg>
      </summary>
      <div className="skill-more">
        {skill.subSkils.length > 0 && <p>{skill.subSkils.join(", ")}</p>}
        {usage && <Link href={usage.href} className="link-line inline-flex min-h-11 items-center font-semibold text-foreground">{usage.label}</Link>}
      </div>
    </details>
  );
}
