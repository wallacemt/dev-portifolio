import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { LivingImage } from "../Living/LivingImage";
import { ShoreLife } from "../Living/Life";
import "./backdrops.css";

/** Fundo de uma tela da landing: ocupa a largura toda, atrás do conteúdo, e some nas bordas. */
export function Backdrop({ className, children }: { className: string; children?: ReactNode }) {
  return <div aria-hidden="true" className={`backdrop ${className}`}>{children}</div>;
}

/** Um compasso de onda; repetido lado a lado, desliza sem emenda. */
const WAVE = "M0 0C90 -46 150 -46 240 0S390 46 480 0S630 -46 720 0S870 46 960 0S1110 -46 1200 0S1350 46 1440 0S1590 -46 1680 0S1830 46 1920 0S2070 -46 2160 0S2310 46 2400 0S2550 -46 2640 0S2790 46 2880 0";

/** As cinco linhas da pauta, que ondulam como o mar. */
export const StaffBackdrop = () => (
  <Backdrop className="backdrop-staff">
    <svg viewBox="0 0 1440 420" preserveAspectRatio="none">
      {[0, 1, 2, 3, 4].map((line) => (
        <path key={line} d={WAVE} vectorEffect="non-scaling-stroke" style={{ "--n": line, "--y": `${110 + line * 46}px` } as CSSProperties} />
      ))}
    </svg>
  </Backdrop>
);

const CLOTHS = ["#c51b68", "#ffc23d", "#1f62cf", "#1f8f5a", "#f2703d", "#8a43d6", "#f4ead8"];

/** Fitas do Bonfim ao vento, fora de foco, na luz do amanhecer. */
export const RibbonsBackdrop = () => (
  <Backdrop className="backdrop-ribbons">
    {Array.from({ length: 13 }, (_, i) => (
      <i key={i} style={{ "--cloth": CLOTHS[(i * 3) % CLOTHS.length], "--at": `${(i * 7.9 + (i % 3) * 1.6).toFixed(1)}%`, "--long": `${34 + ((i * 17) % 38)}%`, "--n": i } as CSSProperties} />
    ))}
  </Backdrop>
);

/** A mão e as cordas do violino, no escuro. */
export const HandBackdrop = () => (
  <Backdrop className="backdrop-hand">
    <Image src="/landing/maos-e-cordas.jpg" alt="" fill sizes="(min-width: 768px) 60vw, 100vw" quality={80} />
  </Backdrop>
);

/** O sol da tarde atravessa a janela e desenha as folhas na parede. */
export const WindowLightBackdrop = () => (
  <Backdrop className="backdrop-window">
    <div>
      {[0, 1, 2, 3, 4, 5].map((pane) => <i key={pane} />)}
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {[-62, -34, -8, 18, 44, 70].map((turn, i) => (
          <path key={turn} d="M0 0C46 -30 126 -34 196 8C126 -6 52 4 0 0Z" style={{ "--turn": `${turn}deg`, "--n": i } as CSSProperties} />
        ))}
      </svg>
    </div>
  </Backdrop>
);

/** Fim de tarde na orla: é aqui que o varal balança. */
export const ShoreBackdrop = () => (
  <Backdrop className="backdrop-shore">
    <div>
      <LivingImage src="/hero/paisagem-tarde.jpg" mask="/hero/mascara-paisagem.png" alt="" sizes="100vw" />
      <ShoreLife />
    </div>
  </Backdrop>
);
