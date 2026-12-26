"use client";
import { ArrowsOutIcon, ArrowUpRightIcon, InstagramLogoIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { spotifyEmbed } from "@/lib/spotify";
import { DRAWINGS_PROFILE, type DrawingsTexts, type LabeledDrawing } from "@/services/drawings";
import type { PublicInterests } from "@/services/interestsPublic";
import type { InterestCategory, PublicInterest } from "@/types/interest";
import { isSoundOn, lampClick } from "../../Hero/scene-audio";
import { stop } from "../../Radio/radio";
import { artOf, CATEGORY_OBJECT, CATEGORY_ORDER } from "../interest-art";
import { DrawingDialog } from "./drawing-dialog";
import { SectionHeading } from "./section-heading";
import "./gallery.css";

/** Quanto tempo cada quadro fica aberto. */
const HOLD_MS = 6000;
const SWIPE_PX = 44;
const external = { target: "_blank", rel: "noopener noreferrer" };

/** O endereço vem do banco: só o que o próprio site remonta vira player ou link do Spotify. */
const playerOf = (item: PublicInterest) => (item.embedUrl ? spotifyEmbed(item.embedUrl) : null);
const pageOf = (player: string) => player.replace("/embed/", "/");

const GLIMPSE = 4;
/** Um mosaico de quadros da própria sala, completado com os das outras. */
const glimpse = (items: PublicInterest[], everything: PublicInterest[]) =>
  [...new Set([...items, ...everything].map(({ title }) => artOf(title)).filter((art): art is string => Boolean(art)))].slice(0, GLIMPSE);

type RoomId = InterestCategory | "drawings";
/** `slides` conta os quadros da parede; nas salas de interesses, o último é o "E mais…". */
type Room = { category: RoomId; slides: number };
interface Props extends PublicInterests {
  /** Os mais recentes do Instagram; vazia, a sala não aparece. */
  drawings: LabeledDrawing[];
  drawingsTexts: DrawingsTexts;
  pauseLabel: string;
  playLabel: string;
}
type InterestRoom = Room & { category: InterestCategory; items: PublicInterest[] };

/** Parede de quadros: cada categoria é uma sala; o quadro escolhido se abre e os outros viram lombada. */
export function BeyondCodeSection({ now, favorites, others = [], texts, drawings, drawingsTexts, pauseLabel, playLabel }: Props) {
  // O que está em andamento vem primeiro na sua sala.
  const walls: InterestRoom[] = CATEGORY_ORDER.map((category) => ({ category, items: [...now, ...favorites, ...others].filter((item) => item.category === category) }))
    .filter(({ items }) => items.length)
    .map((wall) => ({ ...wall, slides: wall.items.length + 1 }));
  const rooms: Room[] = [...(drawings.length ? [{ category: "drawings" as const, slides: drawings.length }] : []), ...walls];
  const [room, setRoom] = useState<RoomId>(rooms[0].category);
  const [open, setOpen] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const everything = [...now, ...favorites, ...others];
  const andMore = texts.andMore ?? "E mais…";
  const nameOf = (category: RoomId) => (category === "drawings" ? drawingsTexts.title : (texts.categories?.[category] ?? category));
  const position = rooms.findIndex(({ category }) => category === room);
  const running = auto && !held && visible && !playing && viewing === null;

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
      if (open < rooms[position].slides - 1) return setOpen(open + 1);
      setRoom(rooms[(position + 1) % rooms.length].category);
      setOpen(0);
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, open, position, rooms]);

  const enter = (category: RoomId) => {
    if (isSoundOn()) lampClick(true);
    setPlaying(null);
    setRoom(category);
    setOpen(0);
  };
  const look = (index: number) => {
    if (index !== open) setPlaying(null);
    setOpen(index);
  };

  // No tablet, deslizar abre o quadro vizinho; no fim da parede, a sala seguinte.
  const from = useRef(0);
  const swipe = (dx: number) => {
    if (Math.abs(dx) < SWIPE_PX || matchMedia("(max-width: 767px)").matches) return;
    const to = open + (dx < 0 ? 1 : -1);
    if (to >= 0 && to < rooms[position].slides) return look(to);
    const next = rooms[(position + (to < 0 ? -1 : 1) + rooms.length) % rooms.length];
    enter(next.category);
    if (to < 0) setOpen(next.slides - 1);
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
            {rooms.map(({ category, slides }) => (
              <button key={category} type="button" aria-pressed={category === room} onClick={() => enter(category)}>
                {category === "drawings" ? (
                  <Image src={drawings[0].image} alt="" width={72} height={72} className="gallery-portrait" />
                ) : (
                  <Image src={CATEGORY_OBJECT[category]} alt="" width={72} height={72} />
                )}
                <span>{nameOf(category)}</span>
                <small>{category === "drawings" ? slides : `${slides - 1}+`}</small>
              </button>
            ))}
          </div>
        </div>
        <ul className="gallery-wall act" hidden={room !== "drawings"} aria-label={drawingsTexts.title} style={{ "--i": 4 } as CSSProperties} data-lenis-prevent-horizontal onTouchStart={(event) => { from.current = event.touches[0].clientX; }} onTouchEnd={(event) => swipe(event.changedTouches[0].clientX - from.current)}>
          {drawings.map(({ id, title, date, image, permalink }, index) => {
            const isOpen = index === open;
            return (
              <li key={id} className="canvas" data-open={isOpen} style={{ "--n": index } as CSSProperties} onPointerEnter={(event) => event.pointerType === "mouse" && look(index)}>
                <span className="canvas-art">
                  <Image src={image} alt="" fill sizes="(min-width: 768px) 460px, 75vw" quality={85} />
                </span>
                {/* O primeiro toque abre o quadro; com ele aberto, mostra o desenho inteiro. */}
                <button type="button" className="canvas-spine" aria-expanded={isOpen} aria-label={title} onClick={() => (isOpen ? setViewing(index) : look(index))}>
                  <span aria-hidden="true">{title}</span>
                </button>
                <div className="canvas-label">
                  <h3 className="font-principal">{title}</h3>
                  {date && <p className="canvas-byline">{date}</p>}
                  <p className="canvas-note">{drawingsTexts.technique}</p>
                  <button type="button" className="canvas-link" onClick={() => setViewing(index)}>{drawingsTexts.view} <ArrowsOutIcon aria-hidden="true" /></button>
                  <a href={permalink} {...external} className="canvas-link">{drawingsTexts.seePost} <InstagramLogoIcon aria-hidden="true" /></a>
                </div>
              </li>
            );
          })}
          <li className="canvas canvas-all" style={{ "--n": drawings.length } as CSSProperties}>
            <a href={DRAWINGS_PROFILE} {...external}>
              <InstagramLogoIcon aria-hidden="true" />
              <span>{drawingsTexts.seeAll}</span>
              <ArrowUpRightIcon aria-hidden="true" weight="bold" />
            </a>
          </li>
        </ul>
        {walls.map(({ category, items }) => (
          <ul key={category} className="gallery-wall act" hidden={category !== room} aria-label={nameOf(category)} style={{ "--i": 4 } as CSSProperties} data-lenis-prevent-horizontal onTouchStart={(event) => { from.current = event.touches[0].clientX; }} onTouchEnd={(event) => swipe(event.changedTouches[0].clientX - from.current)}>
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
                        className="canvas-link canvas-play"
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
                      <a href={href} {...external} className={`canvas-link ${player ? "canvas-app" : ""}`}>
                        {player ? texts.listenOnSpotify : new URL(href).hostname.replace(/^www\./, "")} <ArrowUpRightIcon aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
            {/* Nenhuma parede dá conta de tudo: o último quadro é o "etc.". */}
            <li className="canvas canvas-more" data-open={open === items.length} style={{ "--n": items.length } as CSSProperties} onPointerEnter={(event) => event.pointerType === "mouse" && look(items.length)}>
              <span className="canvas-art" aria-hidden="true">
                {glimpse(items, everything).map((src) => <Image key={src} src={src} alt="" width={260} height={320} />)}
              </span>
              <button type="button" className="canvas-spine" aria-expanded={open === items.length} aria-label={andMore} onClick={() => look(items.length)}><span aria-hidden="true">{andMore}</span></button>
              <div className="canvas-label">
                <h3 className="font-principal">{andMore}</h3>
                <p className="canvas-note">{texts.andMoreNote ?? "Estes são só alguns. Se eu fosse pendurar tudo de que gosto, faltaria parede."}</p>
              </div>
            </li>
          </ul>
        ))}
        <button type="button" className="btn btn-icon gallery-pause" aria-pressed={!auto} aria-label={auto ? pauseLabel : playLabel} data-tip={auto ? pauseLabel : playLabel} onClick={() => setAuto(!auto)}>
          {auto ? <PauseIcon aria-hidden="true" weight="fill" /> : <PlayIcon aria-hidden="true" weight="fill" />}
        </button>
      </div>
      <DrawingDialog drawings={drawings} index={viewing} onChange={setViewing} onClose={() => setViewing(null)} texts={drawingsTexts} />
    </>
  );
}
