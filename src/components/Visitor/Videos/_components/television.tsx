"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { LandingTexts } from "@/services/uiTexts";
import type { YoutubeVideo } from "@/types/youtube";
import { VisitingCat } from "../../Hero/Cat";
import { isSoundOn, lampClick, televisionOn } from "../../Hero/scene-audio";

/** Quanto tempo o chiado fica entre um canal e outro. */
const STATIC_MS = 420;

/** Estado da TV pintada: ligada, canal, chiado e vídeo tocando. O som do aparelho toca mesmo com a rádio desligada, porque a pessoa pediu. */
export function useTelevision(videos: YoutubeVideo[]) {
  const [on, setOn] = useState(true);
  const [channel, setChannel] = useState(0);
  const [turns, setTurns] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tuning, setTuning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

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
    setPlaying(true);
  };
  return { video: videos[channel], on, turns, playing, tuning, power, tune, play };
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
