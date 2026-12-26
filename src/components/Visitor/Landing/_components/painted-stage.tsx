import Image from "@/components/Visitor/Photo";
import type { ReactNode } from "react";
import { LivingImage } from "../../Living/LivingImage";
import { screenPlace, type PaintedScene } from "../painted-scenes";
import "../scenes.css";

interface PaintedStageProps {
  scene: PaintedScene;
  /** Imagem que está na tela: a cor dela ilumina a parede. */
  light?: string;
  /** Texto à esquerda ou à direita da tela, em janelas deitadas. */
  textSide: "left" | "right";
  /** O que aparece dentro da tela pintada. */
  screen: ReactNode;
  /** O que fica sobre a pintura, em % da arte. */
  props?: ReactNode;
  children: ReactNode;
}

/** Seção de tela cheia com uma pintura e uma tela viva dentro dela. */
export function PaintedStage({ scene, light, textSide, screen, props, children }: PaintedStageProps) {
  return (
    <div className="scene" data-text={textSide}>
      <div className="scene-art" style={screenPlace(scene)}>
        <LivingImage src={scene.tall.src} mask={scene.tall.mask} motion={scene.tall.motion} alt="" sizes="100vw" className="scene-tall object-cover" />
        <LivingImage src={scene.wide.src} mask={scene.wide.mask} motion={scene.wide.motion} alt="" sizes="100vw" className="scene-wide object-cover" />
        {light && (
          <span key={light} className="scene-light" aria-hidden="true">
            <Image src={light} alt="" fill sizes="64px" className="object-cover" />
          </span>
        )}
        <div className="scene-screen">{screen}</div>
        {props}
      </div>
      <div className="scene-text">{children}</div>
    </div>
  );
}
