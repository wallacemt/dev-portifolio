import { useEffect, useRef, useState, type RefObject } from "react";

/** Quanto a corda cede no meio da tela, em pixels. */
export const SAG = 46;
/** Pixels por segundo. */
const SPEED = 30;
/** Segundos para a corda ganhar ou perder velocidade. */
const INERTIA = 0.7;
const DRAG_PX = 6;

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** Posição do folheto `index` na tela: a fila dá a volta sem precisar de cópias. */
export function placeOnLine(index: number, offset: number, gap: number, count: number, width: number, card: number) {
  const x = wrap(index * gap + offset + card, gap * count) - card;
  const t = (x + card / 2) / width;
  return { x, y: 4 * SAG * t * (1 - t), tilt: (1 - 2 * t) * Math.min(5, 6300 / width) };
}

/**
 * Faz os folhetos passarem pela corda, seguindo a curva dela. Param com o mouse em cima, com o foco do teclado,
 * fora da tela ou quando `held`; também dá para arrastar. Devolve `false` enquanto a lista é a comum, com rolagem.
 */
export function useMovingLine(list: RefObject<HTMLUListElement | null>, enabled: boolean, held: boolean): boolean {
  const [live, setLive] = useState(false);
  const holding = useRef(held);
  holding.current = held;

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => setLive(enabled && !calm.matches);
    decide();
    calm.addEventListener("change", decide);
    return () => calm.removeEventListener("change", decide);
  }, [enabled]);

  useEffect(() => {
    const ul = list.current;
    if (!live || !ul) return;
    const items = [...ul.children] as HTMLElement[];
    const stop = new AbortController();
    const { signal } = stop;
    let width = 0;
    let card = 0;
    let gap = 0;
    let offset = 0;
    let speed = 0;
    let goal: number | null = null;
    let hovered = false;
    let focused = false;
    let visible = false;
    let frame = 0;
    let last = 0;
    let grab: { id: number; x: number; at: number; moved: boolean } | null = null;

    const place = () => {
      items.forEach((item, index) => {
        const { x, y, tilt } = placeOnLine(index, offset, gap, items.length, width, card);
        // Quem já saiu pela direita espera ali: não precisa ser redesenhado.
        const away = x > width + card;
        if (away && item.dataset.away) return;
        if (away) item.dataset.away = "1";
        else delete item.dataset.away;
        item.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      });
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (goal !== null) {
        const step = (goal - offset) * (1 - Math.exp(-dt * 7));
        offset += step;
        speed = 0;
        if (Math.abs(goal - offset) < 0.5) goal = null;
      } else if (!grab?.moved) {
        const target = hovered || focused || holding.current ? 0 : -SPEED;
        speed += (target - speed) * (1 - Math.exp(-dt / INERTIA));
        offset += speed * dt;
      }
      place();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      width = ul.clientWidth;
      card = items[0].offsetWidth;
      // Com poucos recados eles se espaçam; assim a volta sempre acontece fora da tela.
      gap = Math.max(card + 40, (width + card + 40) / items.length);
      for (const item of items) delete item.dataset.away;
      place();
    };
    const size = new ResizeObserver(measure);
    size.observe(ul);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    sight.observe(ul);

    ul.addEventListener("pointerenter", (event) => { hovered = event.pointerType === "mouse"; }, { signal });
    ul.addEventListener("pointerleave", () => { hovered = false; }, { signal });
    ul.addEventListener("focusin", (event) => {
      const target = event.target as HTMLElement;
      const index = items.findIndex((item) => item.contains(target));
      if (index < 0 || !target.matches(":focus-visible")) return;
      focused = true;
      const { x } = placeOnLine(index, offset, gap, items.length, width, card);
      const middle = (width - card) / 2 - x;
      const total = gap * items.length;
      // Pelo lado mais curto da volta.
      goal = offset + (Math.abs(middle) <= total / 2 ? middle : middle + total);
    }, { signal });
    ul.addEventListener("focusout", () => { focused = false; }, { signal });

    ul.addEventListener("pointerdown", (event) => {
      if (event.button) return;
      grab = { id: event.pointerId, x: event.clientX, at: event.timeStamp, moved: false };
      goal = null;
    }, { signal });
    ul.addEventListener("pointermove", (event) => {
      if (!grab || event.pointerId !== grab.id) return;
      const moved = event.clientX - grab.x;
      if (!grab.moved && Math.abs(moved) < DRAG_PX) return;
      if (!grab.moved) ul.setPointerCapture(event.pointerId);
      const dt = Math.max(1, event.timeStamp - grab.at) / 1000;
      offset += moved;
      speed = Math.max(-1600, Math.min(1600, speed * 0.6 + (moved / dt) * 0.4));
      grab = { ...grab, x: event.clientX, at: event.timeStamp, moved: true };
    }, { signal });
    const drop = (event: PointerEvent) => {
      if (!grab || event.pointerId !== grab.id) return;
      if (event.timeStamp - grab.at > 90) speed = 0;
      if (grab.moved) {
        // Soltar depois de arrastar não abre o folheto.
        const swallow = (click: Event) => { click.stopPropagation(); click.preventDefault(); };
        ul.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => ul.removeEventListener("click", swallow, { capture: true }), 60);
      }
      grab = null;
    };
    ul.addEventListener("pointerup", drop, { signal });
    ul.addEventListener("pointercancel", drop, { signal });
    ul.addEventListener("wheel", (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      goal = null;
      offset -= event.deltaX;
    }, { signal, passive: false });

    return () => {
      stop.abort();
      size.disconnect();
      sight.disconnect();
      cancelAnimationFrame(frame);
      for (const item of items) item.style.transform = "";
    };
  }, [live, list]);

  return live;
}
