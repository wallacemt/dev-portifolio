"use client";
import { HandGrabbingIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { PagesTexts } from "@/services/uiTexts";
import { isSoundOn, pluckNote } from "../../Hero/scene-audio";
import { radii, step, type Disc } from "../skill-physics";
import "./skill-play.css";

export interface PlaySkill {
  id: string;
  title: string;
  image: string;
  stack: string;
  subs: string[];
  /** Títulos dos projetos publicados que a usam. */
  projects: string[];
}

const STEP_S = 1 / 120;
/** Abaixo disso, em pixels por passo, ninguém percebe o movimento. */
const STILL_PX = 0.06;
const STILL_FRAMES = 40;
/** Uma pilha teimosa não pode gastar bateria para sempre. */
const MAX_S = 14;
const TAP_PX = 6;
const SCALE = [196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];

/** O salão das habilidades: discos que caem, se empurram e podem ser jogados. Tocar em um conta onde ele foi usado. */
export function SkillPlay({ skills, stacks, texts, language }: { skills: PlaySkill[]; stacks: { key: string; label: string }[]; texts: PagesTexts; language: string }) {
  const [chosen, setChosen] = useState(0);
  const [stack, setStack] = useState("");
  const hall = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const world = useRef({ discs: [] as Disc[], width: 0, height: 0, frame: 0, held: null as null | { index: number; dx: number; dy: number; x: number; y: number; startX: number; startY: number } });
  const counts = useMemo(() => skills.map(({ projects }) => projects.length), [skills]);

  const draw = useCallback(() => {
    world.current.discs.forEach(({ x, y, r }, index) => {
      const node = nodes.current[index];
      if (node) node.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px)`;
    });
  }, []);
  const wake = useCallback(() => {
    const now = world.current;
    if (now.frame || !now.discs.length) return;
    let last = performance.now();
    const start = last;
    let quiet = 0;
    let rest = 0;
    const tick = (time: number) => {
      now.frame = 0;
      rest += Math.min(0.05, (time - last) / 1000);
      last = time;
      let most = 0;
      while (rest >= STEP_S) {
        const { held, discs } = now;
        if (held) {
          // A mão leva o disco, sem atravessar as paredes.
          const disc = discs[held.index];
          disc.x += (Math.min(now.width - disc.r, Math.max(disc.r, held.x)) - disc.x) * 0.25;
          disc.y += (Math.min(now.height - disc.r, Math.max(disc.r, held.y)) - disc.y) * 0.25;
        }
        most = Math.max(most, step(discs, now.width, now.height, STEP_S));
        rest -= STEP_S;
      }
      draw();
      quiet = most < STILL_PX ? quiet + 1 : 0;
      if (now.held || (quiet < STILL_FRAMES && time - start < MAX_S * 1000)) now.frame = requestAnimationFrame(tick);
    };
    now.frame = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    const el = hall.current;
    if (!el) return;
    const now = world.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fit = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (!width || (width === now.width && height === now.height)) return;
      const sizes = radii(counts, width, height);
      now.discs = sizes.map((r, index) => {
        const old = now.discs[index];
        // Na chegada, entram por cima em fileiras; depois, só se ajustam ao novo tamanho.
        const x = old ? (old.x / now.width) * width : r + ((index * 137.5) % Math.max(1, width - r * 2));
        const y = old ? Math.min(old.y, height - r) : -r - Math.floor(index / 5) * 85;
        return { x, y, px: x, py: y, r, out: old?.out };
      });
      now.width = width;
      now.height = height;
      now.discs.forEach(({ r }, index) => nodes.current[index]?.style.setProperty("--r", `${r.toFixed(1)}px`));
      if (calm) for (let i = 0; i < 900; i++) step(now.discs, width, height, STEP_S);
      draw();
      el.dataset.ready = "true";
    };
    fit();
    const resize = new ResizeObserver(() => {
      fit();
      if (el.dataset.seen) wake();
    });
    resize.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      el.dataset.seen = "true";
      wake();
    }, { threshold: 0.25 });
    seen.observe(el);
    return () => {
      resize.disconnect();
      seen.disconnect();
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, [counts, draw, wake]);

  const choose = (index: number) => {
    setChosen(index);
    pluckNote(SCALE[index % SCALE.length], 0.18);
  };
  const filter = (key: string) => {
    setStack(key);
    world.current.discs.forEach((disc, index) => {
      const out = Boolean(key) && skills[index].stack !== key;
      // Quem volta cai de novo do teto.
      if (disc.out && !out) disc.y = disc.py = -disc.r - (index % 7) * 60;
      disc.out = out;
    });
    const first = skills.findIndex((skill) => !key || skill.stack === key);
    if (key && skills[chosen].stack !== key) setChosen(first);
    wake();
  };

  const place = (event: PointerEvent) => {
    const box = hall.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const grab = (index: number) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button) return;
    const disc = world.current.discs[index];
    const { x, y } = place(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    disc.held = true;
    world.current.held = { index, dx: disc.x - x, dy: disc.y - y, x: disc.x, y: disc.y, startX: event.clientX, startY: event.clientY };
    if (isSoundOn()) pluckNote(SCALE[index % SCALE.length], 0.06);
    wake();
  };
  const carry = (event: PointerEvent) => {
    const { held } = world.current;
    if (!held) return;
    const { x, y } = place(event);
    held.x = x + held.dx;
    held.y = y + held.dy;
  };
  const drop = (event: PointerEvent) => {
    const { held, discs } = world.current;
    if (!held) return;
    discs[held.index].held = false;
    world.current.held = null;
    // Sem arrastar, é um toque (o clique do teclado chega por `onClick`).
    if (event.type === "pointerup" && Math.hypot(event.clientX - held.startX, event.clientY - held.startY) < TAP_PX) choose(held.index);
    wake();
  };

  const skill = skills[chosen];
  return (
    <div className="play needs-script">
      <div className="play-filters" data-lenis-prevent-horizontal="">
        {[{ key: "", label: texts.all }, ...stacks].map(({ key, label }) => <button key={key} type="button" aria-pressed={stack === key} onClick={() => filter(key)}>{label}</button>)}
      </div>
      <div className="play-stage">
        <div ref={hall} className="play-hall">
          {skills.map(({ id, title, image, stack: own }, index) => (
            <button
              key={id} ref={(el) => { nodes.current[index] = el; }} type="button" className="disc" aria-label={title} aria-pressed={index === chosen}
              data-tip={title} data-out={(stack && own !== stack) || undefined} disabled={Boolean(stack) && own !== stack}
              onPointerDown={grab(index)} onPointerMove={carry} onPointerUp={drop} onPointerCancel={drop}
              onClick={(event) => { if (!event.detail) choose(index); }} onDragStart={(event) => event.preventDefault()}
            >
              <Image src={image} alt="" width={48} height={48} draggable={false} />
            </button>
          ))}
        </div>
        <div className="play-card" aria-live="polite">
          <div key={skill.id}>
            <Image src={skill.image} alt="" width={72} height={72} />
            <h2 className="font-principal">{skill.title}</h2>
            {skill.subs.length > 0 && <p>{skill.subs.join(", ")}</p>}
            {skill.projects.length > 0 ? (
              <>
                <h3>{texts.usedIn}</h3>
                <ul>{skill.projects.slice(0, 6).map((project) => <li key={project}>{project}</li>)}</ul>
                <Link href={`/watch/${language}/projects?tech=${encodeURIComponent(skill.title)}`} className="btn btn-outline">{texts.seeProjects}</Link>
              </>
            ) : <p>{texts.notUsed}</p>}
          </div>
        </div>
      </div>
      <p className="play-hint"><HandGrabbingIcon aria-hidden="true" /> {texts.playHint}</p>
    </div>
  );
}
