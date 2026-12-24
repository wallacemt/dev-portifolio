const DELAY_MS = 380;
const GAP = 16;

/**
 * Dica discreta que acompanha o ponteiro. Basta `data-tip="texto"` no elemento.
 * No teclado, aparece embaixo do elemento focado; no toque, não aparece.
 * É só um reforço visual: o nome acessível continua sendo o do próprio elemento.
 */
export function cursorTip(): () => void {
  const tip = document.createElement("div");
  tip.className = "cursor-tip";
  tip.ariaHidden = "true";
  document.body.append(tip);
  let owner: HTMLElement | null = null;
  let timer: ReturnType<typeof setTimeout>;
  let x = 0;
  let y = 0;

  const place = () => {
    const { offsetWidth: w, offsetHeight: h } = tip;
    const left = x + GAP + w > innerWidth - 8 ? x - GAP - w : x + GAP;
    const top = y + GAP + h > innerHeight - 8 ? y - GAP - h : y + GAP;
    tip.style.transform = `translate(${Math.max(8, left)}px, ${Math.max(8, top)}px)`;
  };
  const hide = () => {
    clearTimeout(timer);
    owner = null;
    delete tip.dataset.on;
  };
  const show = (el: HTMLElement, delay: number) => {
    if (el === owner) return;
    hide();
    owner = el;
    timer = setTimeout(() => {
      if (!el.isConnected || !el.dataset.tip) return hide();
      tip.textContent = el.dataset.tip;
      place();
      tip.dataset.on = "true";
    }, delay);
  };
  const over = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const el = (event.target as Element).closest?.<HTMLElement>("[data-tip]");
    if (el) show(el, DELAY_MS);
    else if (owner) hide();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    x = event.clientX;
    y = event.clientY;
    if (tip.dataset.on) place();
  };
  const focus = (event: FocusEvent) => {
    const el = event.target as HTMLElement;
    if (!el.dataset?.tip || !el.matches(":focus-visible")) return;
    const box = el.getBoundingClientRect();
    x = box.left + box.width / 2 - GAP;
    y = Math.min(box.bottom, innerHeight - 60);
    show(el, 0);
  };
  const listeners: [string, EventListener][] = [
    ["pointerover", over as EventListener],
    ["pointermove", move as EventListener],
    ["pointerdown", hide],
    ["focusin", focus as EventListener],
    ["focusout", hide],
    ["scroll", hide],
  ];
  listeners.forEach(([type, listener]) => addEventListener(type, listener, { passive: true }));
  return () => {
    hide();
    listeners.forEach(([type, listener]) => removeEventListener(type, listener));
    tip.remove();
  };
}
