"use client";
import { ArrowUpRightIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { spotifyEmbed } from "@/lib/validations/interest";
import type { PublicInterests } from "@/services/interestsPublic";
import type { InterestCategory, PublicInterest } from "@/types/interest";
import { isSoundOn, lampClick } from "../../Hero/scene-audio";
import { stop } from "../../Radio/radio";
import { artOf, CATEGORY_OBJECT, CATEGORY_ORDER } from "../interest-art";
import { SectionHeading } from "./section-heading";
import "./gallery.css";

/** Quanto tempo cada quadro fica aberto. */
const HOLD_MS = 6000;
const external = { target: "_blank", rel: "noopener noreferrer" };

/** O endereço vem do banco: só o que o próprio site remonta vira player ou link do Spotify. */
const playerOf = (item: PublicInterest) => (item.embedUrl ? spotifyEmbed(item.embedUrl) : null);
const pageOf = (player: string) => player.replace("/embed/", "/");

type Room = { category: InterestCategory; items: PublicInterest[] };

/** Parede de quadros: cada categoria é uma sala; o quadro escolhido se abre e os outros viram lombada. */
export function BeyondCodeSection({ now, favorites, others = [], texts, pauseLabel, playLabel }: PublicInterests & { pauseLabel: string; playLabel: string }) {
  // O que está em andamento vem primeiro na sua sala.
  const rooms: Room[] = CATEGORY_ORDER.map((category) => ({ category, items: [...now, ...favorites, ...others].filter((item) => item.category === category) })).filter(({ items }) => items.length);
  const [room, setRoom] = useState(rooms[0].category);
  const [open, setOpen] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const nameOf = (category: InterestCategory) => texts.categories?.[category] ?? category;
  const position = rooms.findIndex(({ category }) => category === room);
  const running = auto && !held && visible && !playing;

  useEffect(() => {
    const el = root.current;
    // No celular quem passa os quadros é o dedo.
    if (!el || matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px)").matches) return setAuto(false);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.6 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (open + 1 < rooms[position].items.length) return setOpen(open + 1);
      setRoom(rooms[(position + 1) % rooms.length].category);
      setOpen(0);
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, open, position, rooms]);

  const enter = (category: InterestCategory) => {
    if (isSoundOn()) lampClick(true);
    setPlaying(null);
    setRoom(category);
    setOpen(0);
  };
  const look = (index: number) => {
    if (index !== open) setPlaying(null);
    setOpen(index);
  };

  return (
    <>
      <SectionHeading title={texts.title} description={texts.description} />
      <div
        ref={root}
        className="gallery"
        data-running={running}
        style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className="gallery-rooms act" style={{ "--i": 2 } as CSSProperties}>
          <div className="gallery-doors" data-lenis-prevent-horizontal>
            {rooms.map(({ category, items }) => (
              <button key={category} type="button" aria-pressed={category === room} onClick={() => enter(category)}>
                <Image src={CATEGORY_OBJECT[category]} alt="" width={72} height={72} />
                <span>{nameOf(category)}</span>
                <small>{items.length}</small>
              </button>
            ))}
          </div>
        </div>
        {rooms.map(({ category, items }) => (
          <ul key={category} className="gallery-wall act" hidden={category !== room} aria-label={nameOf(category)} style={{ "--i": 4 } as CSSProperties} data-lenis-prevent-horizontal>
            {items.map((item, index) => {
              const art = artOf(item.title);
              const player = playerOf(item);
              const href = player ? pageOf(player) : item.url;
              const isOpen = index === open;
              return (
                <li key={item.id} className="canvas" data-open={isOpen} style={{ "--n": index } as CSSProperties} onPointerEnter={(event) => event.pointerType === "mouse" && look(index)}>
                  <span className="canvas-art" data-object={!art}>
                    <Image src={art ?? CATEGORY_OBJECT[category]} alt="" fill sizes="(min-width: 768px) 460px, 75vw" quality={85} />
                  </span>
                  <button type="button" className="canvas-spine" aria-expanded={isOpen} aria-label={item.title} onClick={() => look(index)}>
                    <span aria-hidden="true">{item.title}</span>
                  </button>
                  <div className="canvas-label">
                    {item.status === "now" && <p className="canvas-now">{texts.status[category]?.now}</p>}
                    <h3 className="font-principal">{item.title}</h3>
                    {item.byline && <p className="canvas-byline">{item.byline}</p>}
                    {item.note && <p className="canvas-note">{item.note}</p>}
                    {player && playing === item.id && (
                      <iframe
                        src={`${player}?theme=0`}
                        title={`Spotify: ${item.title}`}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    )}
                    {player && playing !== item.id && (
                      // O Spotify só carrega depois do clique; no celular o player toca só prévias, então abre o aplicativo.
                      <button
                        type="button"
                        className="canvas-link max-md:hidden"
                        data-tip={texts.spotifyNotice}
                        onClick={() => {
                          stop();
                          setPlaying(item.id);
                        }}
                      >
                        <PlayIcon aria-hidden="true" weight="fill" /> {texts.listenOnSpotify}
                      </button>
                    )}
                    {href && (
                      <a href={href} {...external} className={`canvas-link ${player ? "md:hidden" : ""}`}>
                        {player ? texts.listenOnSpotify : new URL(href).hostname.replace(/^www\./, "")} <ArrowUpRightIcon aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
        <button type="button" className="btn btn-icon gallery-pause" aria-pressed={!auto} aria-label={auto ? pauseLabel : playLabel} data-tip={auto ? pauseLabel : playLabel} onClick={() => setAuto(!auto)}>
          {auto ? <PauseIcon aria-hidden="true" weight="fill" /> : <PlayIcon aria-hidden="true" weight="fill" />}
        </button>
      </div>
    </>
  );
}
