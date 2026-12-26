"use client";
import { useLayoutEffect, type RefObject } from "react";

/** Abre o `<dialog>` por cima de tudo. O que já veio aberto do servidor (`open`) só muda de camada, sem piscar. */
export function useModal(dialog: RefObject<HTMLDialogElement | null>) {
  useLayoutEffect(() => {
    const el = dialog.current;
    if (el?.open) el.close();
    el?.showModal();
    return () => el?.close();
  }, [dialog]);
}
