interface Box {
  top: number;
  height: number;
}
export interface PanelBox extends Box {
  /** Itens de uma lista mais alta que a tela (`data-step`): a rolagem para de item em item. */
  steps?: Box[];
}

/** Folga de arredondamento, em pixels. */
const NEAR = 4;

/** Altura do menu fixo: o item começa logo abaixo dele. */
const MENU = 88;

/** As paradas de um painel. Cada uma traz o primeiro item que ainda não apareceu inteiro. */
function framesOf({ top, height, steps }: PanelBox, view: number): number[] {
  if (height <= view + NEAR) return [top];
  const end = top + height - view;
  if (!steps?.length) return [top, end];
  const stops = [top];
  for (let at = top; at < end - NEAR; ) {
    const hidden = steps.find((step) => step.top + step.height > at + view + NEAR);
    if (!hidden) break;
    let next = hidden.top - MENU;
    // Item maior que a tela: anda por dentro dele, sem pular texto.
    if (next <= at + NEAR) next = Math.min(at + view * 0.8, hidden.top + hidden.height - view + 24);
    at = Math.min(end, next);
    stops.push(at);
  }
  return stops;
}

/**
 * Para onde a rolagem vai a partir de `scroll`. Devolve `null` quando o painel atual
 * é mais alto que a tela, não tem itens marcados e ainda tem conteúdo nessa direção: ali a rolagem é livre.
 */
export function nextStop(panels: PanelBox[], scroll: number, direction: 1 | -1, view: number, max: number): number | null {
  const tall = panels.find(({ top, height, steps }) => !steps?.length && height > view + NEAR && scroll >= top - NEAR && scroll <= top + height - view + NEAR);
  if (tall) {
    const end = tall.top + tall.height - view;
    if (direction > 0 ? scroll < end - NEAR : scroll > tall.top + NEAR) return null;
  }
  const stops = panels.flatMap((panel) => framesOf(panel, view));
  const reachable = [...new Set([...stops, max].map((stop) => Math.min(max, Math.round(stop))))].sort((a, b) => a - b);
  const next = direction > 0 ? reachable.find((stop) => stop > scroll + NEAR) : reachable.findLast((stop) => stop < scroll - NEAR);
  return next ?? null;
}

/** Tela mais próxima de onde a barra foi solta. `null` sem telas, já no lugar ou no meio de um painel alto. */
export function nearestStop(tops: number[], scroll: number, view: number, max: number): number | null {
  if (!tops.length) return null;
  const stops = [...tops, max].map((stop) => Math.min(max, Math.round(stop)));
  const near = stops.reduce((best, stop) => (Math.abs(stop - scroll) < Math.abs(best - scroll) ? stop : best));
  const gap = Math.abs(near - scroll);
  return gap > NEAR && gap <= view / 2 ? near : null;
}
