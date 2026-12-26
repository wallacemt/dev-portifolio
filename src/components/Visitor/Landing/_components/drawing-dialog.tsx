"use client";
import { CaretLeftIcon, CaretRightIcon, InstagramLogoIcon, XIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useEffect, useRef } from "react";
import type { DrawingsTexts, LabeledDrawing } from "@/services/drawings";
import "./gallery.css";

/** Só reserva o espaço: a proporção certa vem da própria foto. */
const SHAPE = { width: 1080, height: 1440 };

/** Um desenho inteiro, com o anterior e o próximo ao alcance das setas. */
export function DrawingDialog({ drawings, index, onChange, onClose, texts }: { drawings: LabeledDrawing[]; index: number | null; onChange: (index: number) => void; onClose: () => void; texts: DrawingsTexts }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drawing = index === null ? null : drawings[index];
  const step = (by: number) => index !== null && onChange((index + by + drawings.length) % drawings.length);

  useEffect(() => {
    if (index !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [index]);

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      className="drawing"
      aria-label={drawing?.title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      {drawing && (
        <figure>
          <Image key={drawing.id} src={drawing.image} alt={`${drawing.title}. ${texts.technique}`} {...SHAPE} sizes="(min-width: 768px) 60svh, 92vw" quality={85} />
          <figcaption>
            <button type="button" className="btn btn-icon" aria-label={texts.previous} onClick={() => step(-1)}><CaretLeftIcon aria-hidden="true" /></button>
            <p aria-live="polite"><strong className="font-principal">{drawing.title}</strong> <a href={drawing.permalink} target="_blank" rel="noopener noreferrer">{texts.seePost} <InstagramLogoIcon aria-hidden="true" /></a></p>
            <button type="button" className="btn btn-icon" aria-label={texts.next} onClick={() => step(1)}><CaretRightIcon aria-hidden="true" /></button>
          </figcaption>
          <button type="button" className="btn btn-icon drawing-close" aria-label={texts.close} onClick={() => dialog.current?.close()}><XIcon aria-hidden="true" /></button>
        </figure>
      )}
    </dialog>
  );
}
