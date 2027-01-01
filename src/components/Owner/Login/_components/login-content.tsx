"use client";
import { type CSSProperties, type FormEvent, useRef, useState } from "react";
import { useOwner } from "@/contexts/OwnerContext";
import { useStudioOpening } from "../use-studio-opening";
import { SecretWordVerification } from "./secret-word-verification";
import { LoginForm } from "./login-form";
import { StudioScene } from "./studio-scene";
import "../studio.css";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const LoginContent = ({ step, next }: { step?: "login" | "verify"; next: string | null }) => {
  const { isVerifySecret } = useOwner();
  const inside = isVerifySecret && step === "login";
  const world = useRef<HTMLDivElement>(null);
  const painting = useRef<HTMLImageElement>(null);
  const heat = useRef(0);
  const [leaving, setLeaving] = useState(false);
  const { progress, open, seen } = useStudioOpening(painting);

  // Cada tecla faz a luz oscilar e ficar um pouco mais clara. O que foi digitado não é lido.
  const flicker = (event: FormEvent) => {
    if (!(event.target instanceof HTMLInputElement) || calm()) return;
    heat.current = Math.min(1, heat.current + 0.08);
    world.current?.style.setProperty("--heat", String(heat.current));
    world.current?.querySelectorAll(".studio-glow").forEach((glow) => glow.animate([{ filter: "brightness(1.7)" }, { filter: "brightness(1)" }], 220));
  };

  // A cena avança e clareia até o painel; só então a rota muda.
  const enter = () => {
    setLeaving(true);
    return new Promise<void>((resolve) => setTimeout(resolve, calm() ? 200 : 650));
  };

  return (
    <div
      className="studio"
      data-open={open || undefined}
      data-seen={seen || undefined}
      data-inside={inside || undefined}
      data-leaving={leaving || undefined}
      data-awake={leaving || undefined}
      style={{ "--progress": open ? 1 : progress } as CSSProperties}
      onInput={flicker}
    >
      <StudioScene world={world} painting={painting} open={open} />
      <div className="studio-content">
        {inside ? <LoginForm next={next} onEnter={enter} /> : <SecretWordVerification next={next} open={open} />}
      </div>
    </div>
  );
};
