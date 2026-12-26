"use client";
import { useCallback, useEffect, useState, type RefObject } from "react";

/** Tela cheia do navegador para um elemento. `able` é falso onde ela não existe, como no iPhone, e no servidor. */
export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const [able, setAble] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    setAble("requestFullscreen" in HTMLElement.prototype);
    const change = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  const flip = useCallback(() => {
    void (document.fullscreenElement ? document.exitFullscreen() : target.current?.requestFullscreen())?.catch(() => {});
  }, [target]);
  return { able, full, flip };
}
