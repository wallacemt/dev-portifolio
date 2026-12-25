/** Um toque curto ainda é clique; passou disso, é arrasto. */
const DRAG_PX = 6;
/** Quanto o trilho ainda corre depois de solto, em ms de velocidade. */
const GLIDE_MS = 220;
const RAIL = "[data-lenis-prevent-horizontal]";
const loose = (el: Element) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "hidden";

/** Onde o trilho para: no cartão mais perto, se ele tem encaixe. */
function restingPlace(rail: HTMLElement, wanted: number): number {
  if (getComputedStyle(rail).scrollSnapType === "none") return wanted;
  const box = rail.getBoundingClientRect();
  const inset = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
  const max = rail.scrollWidth - rail.clientWidth;
  // Cartões dentro de grupos se marcam com `data-stop`.
  const marked = rail.querySelectorAll("[data-stop]");
  const stops = [...(marked.length ? marked : rail.children)].map((card) => {
    const { left, width } = card.getBoundingClientRect();
    const at = left - box.left + rail.scrollLeft;
    return Math.min(max, Math.max(0, getComputedStyle(card).scrollSnapAlign.includes("center") ? at - (box.width - width) / 2 : at - inset));
  });
  return stops.reduce((best, stop) => (Math.abs(stop - wanted) < Math.abs(best - wanted) ? stop : best), stops[0] ?? wanted);
}

/** Todo trilho lateral do site também se arrasta com o mouse; o dedo usa a rolagem do navegador. */
export function dragRails(): () => void {
  let drag: { rail: HTMLElement; x: number; left: number; lastX: number; lastTime: number; speed: number; moved: boolean } | null = null;
  let dropped = false;
  let release: ReturnType<typeof setTimeout>;

  const over = (event: PointerEvent) => {
    const rail = (event.target as Element).closest?.<HTMLElement>(RAIL);
    if (rail && event.pointerType === "mouse") rail.toggleAttribute("data-loose", loose(rail));
  };
  const down = (event: PointerEvent) => {
    dropped = false;
    if (event.pointerType !== "mouse" || event.button) return;
    const rail = (event.target as Element).closest?.<HTMLElement>(RAIL);
    if (!rail || !loose(rail)) return;
    drag = { rail, x: event.clientX, left: rail.scrollLeft, lastX: event.clientX, lastTime: event.timeStamp, speed: 0, moved: false };
  };
  const move = (event: PointerEvent) => {
    if (!drag) return;
    const by = event.clientX - drag.x;
    if (!drag.moved && Math.abs(by) < DRAG_PX) return;
    drag.moved = true;
    clearTimeout(release);
    drag.rail.dataset.dragging = "";
    drag.rail.scrollLeft = drag.left - by;
    const time = Math.max(1, event.timeStamp - drag.lastTime);
    drag.speed = 0.6 * drag.speed + 0.4 * ((drag.lastX - event.clientX) / time);
    drag.lastX = event.clientX;
    drag.lastTime = event.timeStamp;
  };
  const up = (event: PointerEvent) => {
    if (!drag) return;
    const { rail, moved, speed, lastTime } = drag;
    drag = null;
    if (!moved) return;
    dropped = true;
    const wanted = rail.scrollLeft + (event.timeStamp - lastTime > 80 ? 0 : speed * GLIDE_MS);
    // O encaixe só volta quando o trilho já parou no lugar, senão ele pula.
    delete rail.dataset.dragging;
    const left = restingPlace(rail, wanted);
    rail.dataset.dragging = "";
    rail.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    release = setTimeout(() => { delete rail.dataset.dragging; }, 600);
  };
  const click = (event: MouseEvent) => {
    if (!dropped) return;
    dropped = false;
    event.preventDefault();
    event.stopPropagation();
  };
  const hold = (event: DragEvent) => {
    if ((event.target as Element).closest?.(RAIL)) event.preventDefault();
  };
  addEventListener("pointerover", over, { passive: true });
  addEventListener("pointerdown", down, { passive: true });
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  addEventListener("click", click, true);
  addEventListener("dragstart", hold);
  return () => {
    clearTimeout(release);
    removeEventListener("pointerover", over);
    removeEventListener("pointerdown", down);
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    removeEventListener("click", click, true);
    removeEventListener("dragstart", hold);
  };
}
