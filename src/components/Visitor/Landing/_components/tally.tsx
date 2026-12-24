"use client";
import { useEffect, useRef } from "react";

const TIME_MS = 1700;

/** Número que conta até o valor quando entra na tela. O HTML já traz o valor final: sem JavaScript ou com menos movimento, nada muda. */
export function Tally({ value, locale, delay = 0 }: { value: number; locale: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = value.toLocaleString(locale);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now() + delay;
      const draw = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / TIME_MS));
        el.textContent = Math.round(value * (1 - (1 - t) ** 4)).toLocaleString(locale);
        if (t < 1) frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = text;
    };
  }, [value, locale, delay, text]);
  // A largura final fica reservada: o texto ao lado não dança durante a contagem.
  return (
    <span className="tally">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="tally-room">{text}</span>
      <span ref={ref} aria-hidden="true">{text}</span>
    </span>
  );
}
