"use client";
import { CornersOutIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { LandingTexts } from "@/services/uiTexts";
import type { YoutubeVideo } from "@/types/youtube";
import { VisitingCat } from "../../Hero/Cat";
import { isSoundOn, lampClick, televisionOn } from "../../Hero/scene-audio";
import { yieldTo } from "../../Radio/radio";
import { useVideoYield } from "../../Radio/use-video-yield";

/** Quanto tempo o chiado fica entre um canal e outro. */
const STATIC_MS = 420;

/** Sem resposta do navegador nesse tempo, a tela cheia foi recusada. */
const REFUSED_MS = 600;

/** Estado da TV pintada: ligada, canal, chiado e vídeo tocando. O som do aparelho toca mesmo com a rádio desligada, porque a pessoa pediu. */
export function useTelevision(videos: YoutubeVideo[]) {
  const [on, setOn] = useState(true);
  const [channel, setChannel] = useState(0);
  const [turns, setTurns] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tuning, setTuning] = useState(false);
  const [moving, setMoving] = useState(true);
  /** Vídeo do tamanho da janela, para quando o navegador recusa a tela cheia. */
  const [wide, setWide] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const follow = useVideoYield(setMoving);
  const player = useCallback((el: HTMLIFrameElement | null) => {
    frame.current = el;
    follow(el);
  }, [follow]);
  // Tirar o vídeo da TV não gera aviso do YouTube: a rádio volta por aqui.
  useEffect(() => {
    if (playing) return;
    yieldTo(false);
    setWide(false);
  }, [playing]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asking = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(asking.current);
  }, []);

  const power = () => {
    if (on) lampClick(false);
    else televisionOn();
    navigator.vibrate?.(12);
    setOn(!on);
    setPlaying(false);
  };
  const tune = () => {
    if (!on) return power();
    lampClick(true);
    setTurns(turns + 1);
    setPlaying(false);
    setTuning(true);
    setChannel((channel + 1) % videos.length);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTuning(false), STATIC_MS);
  };
  /** Toca o canal atual ou o escolhido, ligando a TV se preciso. */
  const play = (next = channel) => {
    if (isSoundOn()) lampClick(true);
    setOn(true);
    setChannel(next);
    setMoving(true);
    setPlaying(true);
  };
  const toggle = () => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: moving ? "pauseVideo" : "playVideo", args: [] }), "https://www.youtube.com");
    setMoving(!moving);
  };
  /** Tela cheia de verdade ou, se o navegador recusar (iPhone, páginas embutidas), a janela inteira. */
  const enlarge = () => {
    let settled = false;
    const refused = () => {
      if (settled) return;
      settled = true;
      if (!document.fullscreenElement) setWide(true);
    };
    clearTimeout(asking.current);
    asking.current = setTimeout(refused, REFUSED_MS);
    if (frame.current?.requestFullscreen) frame.current.requestFullscreen().catch(refused);
    else refused();
  };
  const shrink = useCallback(() => setWide(false), []);
  return { video: videos[channel], on, turns, playing, tuning, moving, wide, player, power, tune, play, toggle, enlarge, shrink };
}

interface TelevisionPropsProps {
  tv: ReturnType<typeof useTelevision>;
  texts: LandingTexts;
  channels: number;
}

/** O que se toca na pintura: o botão de cima liga, o de baixo troca de canal, e o gato dorme em cima. */
export function TelevisionProps({ tv, texts, channels }: TelevisionPropsProps) {
  const label = tv.on ? texts.tvOff : texts.tvOn;
  return (
    <>
      <button type="button" className="tv-knob tv-power" aria-label={label} aria-pressed={tv.on} data-tip={label} onClick={tv.power} />
      {channels > 1 && (
        <button type="button" className="tv-knob tv-channel" aria-label={texts.tvChannel} data-tip={texts.tvChannel} onClick={tv.tune} style={{ "--turn": `${tv.turns * 40}deg` } as CSSProperties} />
      )}
      <VisitingCat label={texts.petCat} className="tv-cat" always="dorme" />
    </>
  );
}

/** Controle remoto: pausa e tela cheia fora do vídeo, ao alcance mesmo quando os controles do YouTube somem. */
export function TelevisionRemote({ tv, texts }: Omit<TelevisionPropsProps, "channels">) {
  if (!(tv.playing && tv.on)) return null;
  const Icon = tv.moving ? PauseIcon : PlayIcon;
  return (
    <>
      <button type="button" onClick={tv.toggle} className="btn btn-outline"><Icon aria-hidden="true" weight="fill" /> {tv.moving ? texts.tvPause : texts.tvResume}</button>
      <button type="button" onClick={tv.enlarge} className="btn btn-quiet"><CornersOutIcon aria-hidden="true" weight="bold" /> {texts.tvFullscreen}</button>
    </>
  );
}
