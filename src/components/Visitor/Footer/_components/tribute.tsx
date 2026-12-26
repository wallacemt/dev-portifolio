"use client";
import { PawPrintIcon, XIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useRef, type CSSProperties, type MouseEvent } from "react";
import type { TributeTexts } from "@/services/uiTexts";
import { isSoundOn, pageTurn, purr } from "../../Hero/scene-audio";
import "./tribute.css";

/** Quando a foto começa a sair do envelope. */
const REVEAL_MS = 950;

/** O retrato do Olavo no rodapé. Ao toque, chega uma carta: a foto sai do envelope e o texto aparece ao lado. */
export function Tribute({ texts }: { texts: TributeTexts }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const open = () => {
    const el = dialog.current;
    if (!el || !envelope.current || !photo.current) return;
    el.showModal();
    el.scrollTop = 0;
    // A foto já está no lugar final; a animação a traz de dentro do envelope, no meio da tela.
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = photo.current;
    const height = envelope.current.offsetHeight;
    el.style.setProperty("--dx", `${el.clientWidth / 2 - offsetLeft - offsetWidth / 2}px`);
    el.style.setProperty("--dy", `${el.clientHeight / 2 - offsetTop - offsetHeight / 2}px`);
    el.style.setProperty("--rise", `${height * -0.95}px`);
    el.style.setProperty("--small", String((height * 0.9) / offsetHeight));
    if (!isSoundOn()) return;
    pageTurn();
    timer.current = setTimeout(purr, REVEAL_MS);
  };
  /** O primeiro toque adianta a cena; com ela pronta, tocar fora fecha. */
  const touch = (event: MouseEvent) => {
    const running = dialog.current?.getAnimations({ subtree: true }).filter(({ playState }) => playState === "running") ?? [];
    if (running.length) return running.forEach((animation) => animation.finish());
    if (!(event.target as Element).closest(".tribute-photo, .tribute-paper")) dialog.current?.close();
  };

  return (
    <>
      <button type="button" className="keepsake" aria-label={texts.open} aria-haspopup="dialog" data-tip={texts.open} onClick={open}>
        <span className="keepsake-letter" aria-hidden="true" />
        <span className="keepsake-frame">
          <Image src="/life/olavo.webp" alt="" width={560} height={840} sizes="(max-width: 639px) 96px, 150px" />
          <span className="font-principal">Olavo</span>
        </span>
      </button>

      <dialog ref={dialog} className="tribute" aria-labelledby="tribute-title" data-lenis-prevent onClick={touch} onClose={() => clearTimeout(timer.current)}>
        <div ref={envelope} className="tribute-envelope tribute-back" aria-hidden="true"><i className="tribute-flap" /></div>
        <div className="tribute-envelope tribute-front" aria-hidden="true"><span className="tribute-seal"><PawPrintIcon weight="fill" /></span></div>
        <article>
          <div ref={photo} className="tribute-photo">
            <Image src="/life/olavo.webp" alt={texts.portrait} width={560} height={840} sizes="(min-width: 768px) 340px, 56vw" quality={85} />
          </div>
          <div className="tribute-paper">
            <h2 id="tribute-title" className="font-principal">{texts.title}</h2>
            {texts.text.map((line, index) => <p key={line} style={{ "--n": index } as CSSProperties}>{line}</p>)}
            <p className="tribute-signature font-principal" style={{ "--n": texts.text.length } as CSSProperties}>{texts.signature} <PawPrintIcon aria-hidden="true" weight="fill" /></p>
          </div>
        </article>
        <button type="button" className="btn btn-icon tribute-close" aria-label={texts.close} data-tip={texts.close} onClick={(event) => { event.stopPropagation(); dialog.current?.close(); }}><XIcon aria-hidden="true" /></button>
      </dialog>
    </>
  );
}
