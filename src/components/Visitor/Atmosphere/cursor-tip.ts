const DELAY_MS = 380;
const GAP = 16;

/**
 * Dica discreta que acompanha o ponteiro. Basta `data-tip="texto"` no elemento.
 * No teclado, aparece embaixo do elemento focado; no toque, só com `data-tip-tap` (o que não tem outra ação).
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
  const under = (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    x = box.left + box.width / 2 - GAP;
    y = Math.min(box.bottom, innerHeight - 60);
    show(el, 0);
  };
  const focus = ({ target }: FocusEvent) => {
    const el = target as HTMLElement;
    if (el.dataset?.tip && el.matches(":focus-visible")) under(el);
  };
  const tap = ({ target }: Event) => {
    const el = (target as Element).closest?.<HTMLElement>("[data-tip-tap]");
    if (el) under(el);
  };
  const listeners: [string, EventListener][] = [
    ["pointerover", over as EventListener],
    ["pointermove", move as EventListener],
    ["pointerdown", hide],
    ["focusin", focus as EventListener],
    ["click", tap],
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
