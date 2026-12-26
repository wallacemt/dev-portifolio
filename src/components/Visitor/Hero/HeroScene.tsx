"use client";
import Image from "@/components/Visitor/Photo";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAway } from "@/hooks/use-away";
import { useHour } from "@/hooks/use-hour";
import { useWeather } from "@/hooks/use-weather";
import type { Weather } from "@/services/weather";
import { WindowCat } from "./Cat";
import { DISPLAY, EASEL_SHEET, KNOB, OBJECTS, ROOM, SCORE_SHEET, SCREEN_SHEET, VIEW, WINDOW, lay, place, viewMask, type SceneObject } from "./scene.config";
import { DRAWINGS_PROFILE } from "@/services/drawings";
import type { LatestProject } from "./latest-project";
import { ShoreLife } from "../Living/Life";
import { LivingImage } from "../Living/LivingImage";
import { RadioDisplay } from "../Radio/RadioDisplay";
import { comeNear, setSea, start, toggle, useRadio } from "../Radio/radio";
import { DeskClock } from "./DeskClock";
import { lampClick, powerUp } from "./scene-audio";
import type { SceneTexts } from "./scene-texts";
import { nightAmount } from "./scene-time";
import { Rain } from "./Rain";
import { SceneIntro } from "./SceneIntro";
import { MusicSheet } from "./MusicSheet";
import { nextNote, noteAt, STRING_NOTES } from "./score";
import { TiedRibbons } from "./Ribbon";
import { WindowView } from "./WindowView";
import { useOverture } from "./use-overture";
import { useRoomPan } from "./use-room-pan";
import { useScore } from "./use-score";
import styles from "./hero.module.css";

/** Acima do padrão (75): são as maiores pinturas do site, e a compressão aparece nos degradês. */
const QUALITY = 85;
/** Em pé o quarto passa muito da tela: abaixo do tamanho real, senão o celular baixaria a maior versão. */
const ROOM_SIZES = "(max-aspect-ratio: 6/5) 75vh, (max-width: 1199px) 118vw, (max-aspect-ratio: 3/2) 150vh, 100vw";
const VIEW_SIZES = "(max-aspect-ratio: 6/5) 50vh, (max-aspect-ratio: 3/2) 78vh, 52vw";
/** Chuva traz mais vento e mar mais agitado. */
const AIR = { clear: { wind: 1 }, rain: { wind: 1.7 } };
/** Estrelas que piscam sobre as pintadas, em % da paisagem. */
const STARS = [[9, 9], [18, 22], [27, 6], [35, 17], [44, 9], [74, 7], [83, 20], [91, 10], [69, 30], [14, 33]];

const easel = lay(EASEL_SHEET);
const screen = lay(SCREEN_SHEET);
const paper = lay(SCORE_SHEET);

/** A cortina abre uma vez por carregamento; voltar de outra página do site não a repete. */
let opened = false;

interface HeroSceneProps {
  texts: SceneTexts;
  initialHour: number;
  initialWeather: Weather;
  /** Assinatura da cortina de abertura. */
  name: string;
  /** Fotos dos desenhos para o cavalete, da mais recente para a mais antiga. */
  drawings: string[];
  /** O que está aberto no computador. */
  project: LatestProject | null;
  children: ReactNode;
}

export function HeroScene({ texts, initialHour, initialWeather, name, drawings, project, children }: HeroSceneProps) {
  const root = useRef<HTMLElement>(null);
  useAway(root);
  const knob = useRef<HTMLSpanElement>(null);
  const hour = useHour(initialHour);
  const [loaded, setLoaded] = useState({ room: false, view: false });
  const [returning] = useState(() => opened);
  const [entered, setEntered] = useState(false);
  const [curtain, setCurtain] = useState(!returning);
  const { on: sound, near } = useRadio();
  const { write, ...score } = useScore();
  const [lamp, setLamp] = useState<boolean | null>(null);
  const [drawing, setDrawing] = useState(0);
  const [string, setString] = useState<number | null>(null);
  const pan = useRoomPan(entered, returning);
  const stage = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLButtonElement>(null);
  const approach = useRef<Animation | null>(null);
  const [looking, setLooking] = useState(false);
  const { raining, temperature } = useWeather(initialWeather);

  const night = nightAmount(hour);
  const lampOn = lamp ?? night > 0.5;
  const enter = useCallback(() => setEntered(true), []);
  const finish = useCallback(() => {
    opened = true;
    setEntered(true);
    setCurtain(false);
  }, []);
  const { parts } = useOverture(curtain, hour);
  const overture = useMemo(() => ({ ...parts, room: Number(loaded.room), view: Number(loaded.view) }), [parts, loaded]);

  useEffect(() => {
    if (returning) setEntered(true);
  }, [returning]);

  // Profundidade: ponteiro e rolagem viram variáveis CSS, sem renderizar de novo.
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      frame = 0;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
      el.style.setProperty("--leave", Math.min(1, scrollY / el.offsetHeight).toFixed(3));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(write);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX / innerWidth - 0.5;
      y = event.clientY / innerHeight - 0.5;
      schedule();
    };
    el.addEventListener("pointermove", move);
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      removeEventListener("scroll", schedule);
    };
  }, []);

  useEffect(() => {
    if (string === null) return;
    const timer = setTimeout(() => setString(null), 700);
    return () => clearTimeout(timer);
  }, [string]);

  // O mar é mais alto perto da janela; longe do hero, vira fundo.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setSea(entry.isIntersecting, raining), { rootMargin: "-40% 0px" });
    observer.observe(el);
    return () => {
      observer.disconnect();
      setSea(false);
    };
  }, [raining]);

  /** A câmera anda até um objeto; na saída, volta pelo mesmo caminho. */
  const walkTo = (box: DOMRect, close: number) => {
    if (!stage.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = innerWidth / 2 - (box.left + box.width / 2);
    const y = innerHeight / 2 - (box.top + box.height / 2);
    approach.current = stage.current.animate({ translate: ["0 0", `${x}px ${y}px`], scale: [getComputedStyle(stage.current).scale, String(close)] }, { duration: 1100, easing: "cubic-bezier(0.55, 0, 0.2, 1)", fill: "forwards" });
  };
  /** A janela aberta ocupa a tela. */
  const look = () => {
    const box = pane.current?.getBoundingClientRect();
    if (!box) return;
    walkTo(box, Math.max(innerWidth / box.width, innerHeight / box.height));
    setLooking(true);
  };
  const stepBack = useCallback(() => approach.current?.reverse(), []);
  const stayIn = useCallback(() => {
    setLooking(false);
    // Solta o palco só quando a volta termina.
    void approach.current?.finished.then((move) => move.cancel(), () => {});
    pane.current?.focus({ preventScroll: true });
  }, []);

  /** Chegar perto do rádio já o liga. A tela dele abre no meio do caminho. */
  const listen = (event: React.MouseEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (!sound) void start();
    walkTo(box, Math.min(innerWidth / box.width, innerHeight / box.height) * 0.66);
    setTimeout(() => comeNear(true), approach.current ? 420 : 0);
  };
  const wasNear = useRef(false);
  useEffect(() => {
    if (wasNear.current && !near && approach.current) {
      stepBack();
      void approach.current.finished.then((move) => move.cancel(), () => {});
      approach.current = null;
    }
    wasNear.current = near;
  }, [near, stepBack]);

  const actions: Partial<Record<SceneObject["id"], (event: React.MouseEvent) => void>> = {
    radio: listen,
    stand: (event) => {
      const box = event.currentTarget.getBoundingClientRect();
      write(event.detail ? noteAt((event.clientY - box.top) / box.height) : nextNote(score.notes));
    },
    lamp: () => {
      lampClick(!lampOn);
      setLamp(!lampOn);
    },
    controller: powerUp,
    easel: () => setDrawing((value) => value + 1),
    violin: (event) => {
      // Pelo teclado não há posição do ponteiro: toca o lá.
      const box = event.currentTarget.getBoundingClientRect();
      const at = event.detail ? Math.floor(((event.clientX - box.left) / box.width) * 4) : 2;
      const next = Math.min(3, Math.max(0, at));
      write(STRING_NOTES[next]);
      setString(next);
    },
  };

  /** Objetos que abrem outro site: o projeto no computador e, sem desenhos para mostrar, a conta no cavalete. */
  const links: Partial<Record<SceneObject["id"], { href: string; label: string }>> = {
    ...(project?.url && { computer: { href: project.url, label: texts.computerOpen.replace("{project}", () => project.title) } }),
    ...(!drawings.length && { easel: { href: DRAWINGS_PROFILE, label: texts.easelAll } }),
  };
  const sky = raining ? "rain" : "clear";
  const clock = `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60) % 60).padStart(2, "0")}`;
  const onRoom = () => setLoaded((value) => ({ ...value, room: true }));
  const onView = () => setLoaded((value) => ({ ...value, view: true }));

  /** O quarto na hora certa; a versão com o outro estado do abajur chega depois da abertura. */
  const room = (time: keyof typeof ROOM, main: boolean) => (
    <div className={time === "night" ? `${styles.roomLayer} ${styles.night}` : styles.roomLayer}>
      {(lampOn || entered) && (
        <Image src={ROOM[time].on} alt={main && lampOn ? texts.alt : ""} fill priority={main && lampOn} sizes={ROOM_SIZES} quality={QUALITY} className={styles.room} onLoad={onRoom} />
      )}
      {(!lampOn || entered) && (
        <Image src={ROOM[time].off} alt={main && !lampOn ? texts.alt : ""} fill priority={main && !lampOn} sizes={ROOM_SIZES} quality={QUALITY} className={`${styles.room} ${styles.unlit}`} data-visible={!lampOn} onLoad={onRoom} />
      )}
    </div>
  );

  /** Só a versão da hora: até ela carregar, vale a janela pintada no quarto. */
  const landscape = (sizes: string, ready?: () => void) => (
    <>
      {/* A opacidade fica na camada: na imagem e na animação, a noite contaria duas vezes. */}
      {night < 1 && <LivingImage src={VIEW.day[sky]} mask={viewMask("day", sky)} motion={AIR[sky]} alt="" loading="eager" sizes={sizes} quality={QUALITY} onLoad={ready} />}
      {night > 0 && (
        <span className={`${styles.outside} ${styles.night}`}>
          <LivingImage src={VIEW.night[sky]} mask={viewMask("night", sky)} motion={AIR[sky]} alt="" loading="eager" sizes={sizes} quality={QUALITY} onLoad={ready} />
        </span>
      )}
      <span className={styles.shore}><ShoreLife quiet={raining || night > 0.5} /></span>
      <span className={styles.lighthouse} />
      {night > 0 && !raining && (
        <span className={styles.stars}>
          {STARS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, "--i": i } as CSSProperties} />)}
          <b />
        </span>
      )}
    </>
  );

  const wide = "(max-aspect-ratio: 3/2) 174vh, 116vw";
  const flank = (
    <>
      {night < 1 && <Image src={VIEW.day[sky]} alt="" fill sizes={wide} quality={QUALITY} />}
      {night > 0 && <Image src={VIEW.night[sky]} alt="" fill sizes={wide} quality={QUALITY} className={styles.night} />}
    </>
  );

  return (
    <section
      ref={root}
      className={styles.hero}
      data-panel=""
      data-entered={entered}
      data-returning={returning}
      data-sound={sound}
      data-rain={raining}
      style={{ "--night": night } as CSSProperties}
    >
      <div ref={pan} className={styles.pan} data-lenis-prevent-horizontal="">
        <div ref={stage} className={styles.stage}>
          {night < 1 && room("day", night <= 0.5)}
          {night > 0 && room("night", night > 0.5)}

          <div className={styles.window} style={place(WINDOW)} aria-hidden="true">
            <div className={styles.view}>{landscape(VIEW_SIZES, onView)}</div>
            {raining && <Rain />}
            {!night && !raining && Array.from({ length: 9 }, (_, i) => <i key={i} className={styles.dust} style={{ "--i": i } as CSSProperties} />)}
          </div>

          <button ref={pane} type="button" className={`${styles.object} ${styles.pane}`} style={place(WINDOW)} aria-label={texts.window} data-tip={texts.window} onClick={look} />
          <TiedRibbons />
          {/* O próximo desenho já fica carregado, invisível, para a troca não piscar. */}
          <span className={styles.sheet} style={easel.outer} aria-hidden="true">
            <span style={easel.inner}>
              {entered && drawings.map((src, i) => {
                const turn = drawing % drawings.length;
                const near = i === turn || i === (turn + 1) % drawings.length || i < drawing;
                return near && <Image key={src} src={src} alt="" fill sizes="(max-aspect-ratio: 3/2) 20svh, 12vw" quality={QUALITY} data-visible={i === turn} />;
              })}
            </span>
          </span>
          {project && entered && (
            <span className={styles.screen} style={screen.outer} aria-hidden="true">
              <span style={screen.inner}>
                <span className={styles.browser}><i /><i /><i /><b>{project.address}</b></span>
                <span className={styles.webpage}><Image src={project.image} alt="" fill sizes="(max-aspect-ratio: 3/2) 24svh, 15vw" quality={QUALITY} /></span>
              </span>
            </span>
          )}
          <span className={styles.paper} style={paper.outer} aria-hidden="true"><span style={paper.inner}><MusicSheet {...score} /></span></span>
          <span className={styles.display} style={place(DISPLAY)}><RadioDisplay texts={texts} /></span>
          <span ref={knob} style={{ position: "absolute", ...place(KNOB) }} aria-hidden="true" />

          {OBJECTS.map((object) => {
            const link = links[object.id];
            const label = link?.label ?? texts[object.id];
            const href = link?.href ?? object.href;
            const props = { className: styles.object, style: place(object.rect), "data-object": object.id, "aria-label": label, "data-tip": label };
            const content = (
              <>
                {object.image && <Image src={object.image} alt="" fill sizes="20vw" />}
                {object.id === "violin" && (
                  <span className={styles.strings} aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => <i key={i} data-ringing={string === i} />)}
                  </span>
                )}
              </>
            );
            return href ? (
              <a key={object.id} href={href} {...(link ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>{content}</a>
            ) : (
              <button key={object.id} type="button" onClick={actions[object.id]} aria-pressed={object.id === "lamp" ? lampOn : undefined} {...props}>
                {content}
              </button>
            );
          })}

          <DeskClock
            time={clock}
            temperature={temperature}
            raining={raining}
            daylight={hour >= 5.5 && hour < 18}
            tip={texts.clock}
            label={`Salvador, ${clock}${temperature === null ? "" : `, ${temperature}°C, ${texts[raining ? "raining" : "clear"]}`}`}
          />
          <WindowCat hour={hour} label={texts.cat} sound={sound} />
          <span className={styles.hint} aria-hidden="true">{texts.hint}</span>
        </div>
      </div>
      <span className={styles.where} aria-hidden="true" />

      {children}

      {looking && (
        <WindowView texts={texts} clock={clock} temperature={temperature} raining={raining} onLeave={stepBack} onClose={stayIn} flank={flank}>
          <div className={styles.outside} style={{ "--night": night } as CSSProperties}>{landscape(wide)}</div>
        </WindowView>
      )}
      {curtain && <SceneIntro overture={overture} name={name} texts={texts} target={knob} sound={sound} onSound={toggle} onEnter={enter} onDone={finish} />}
    </section>
  );
}
