"use client";
import { useEffect, useRef } from "react";
import styles from "./hero.module.css";

const W = 560;
const H = 455;

/** Chuva só dentro da janela; para quando sai da tela. */
export function Rain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const drops = Array.from({ length: 80 }, () => ({ x: Math.random() * W * 1.2, y: Math.random() * H, v: 8 + Math.random() * 9 }));
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      c.clearRect(0, 0, W, H);
      c.strokeStyle = "#d9c2f05c";
      c.beginPath();
      for (const d of drops) {
        d.x -= d.v * 0.3;
        d.y += d.v;
        if (d.y > H) Object.assign(d, { x: Math.random() * W * 1.2, y: -20 });
        c.moveTo(d.x, d.y);
        c.lineTo(d.x - d.v * 0.45, d.y + d.v * 1.5);
      }
      c.stroke();
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) draw();
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={ref} width={W} height={H} className={styles.rain} />;
}
