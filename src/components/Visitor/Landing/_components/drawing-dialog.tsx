"use client";
import { CaretLeftIcon, CaretRightIcon, XIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { DrawingsTexts } from "@/services/interestsPublic";
import { DRAWING_HEIGHT, DRAWINGS, drawingSrc } from "../../drawings";

/** Um desenho inteiro, com o anterior e o próximo ao alcance das setas. */
export function DrawingDialog({ index, onChange, onClose, texts }: { index: number | null; onChange: (index: number) => void; onClose: () => void; texts: DrawingsTexts }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drawing = index === null ? null : DRAWINGS[index];
  const step = (by: number) => index !== null && onChange((index + by + DRAWINGS.length) % DRAWINGS.length);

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
          <Image key={drawing.id} src={drawingSrc(drawing.id)} alt={`${drawing.title}, ${drawing.from}. ${texts.technique}`} width={drawing.width} height={DRAWING_HEIGHT} sizes="(min-width: 768px) 60svh, 92vw" quality={85} />
          <figcaption>
            <button type="button" className="btn btn-icon" aria-label={texts.previous} onClick={() => step(-1)}><CaretLeftIcon aria-hidden="true" /></button>
            <p aria-live="polite"><strong className="font-principal">{drawing.title}</strong> {drawing.from}</p>
            <button type="button" className="btn btn-icon" aria-label={texts.next} onClick={() => step(1)}><CaretRightIcon aria-hidden="true" /></button>
          </figcaption>
          <button type="button" className="btn btn-icon drawing-close" aria-label={texts.close} onClick={() => dialog.current?.close()}><XIcon aria-hidden="true" /></button>
        </figure>
      )}
    </dialog>
  );
}
