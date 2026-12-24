export interface PanelBox {
  top: number;
  height: number;
}

/** Folga de arredondamento, em pixels. */
const NEAR = 4;

/**
 * Para onde a rolagem vai a partir de `scroll`. Devolve `null` quando o painel atual
 * é mais alto que a tela e ainda tem conteúdo nessa direção: ali a rolagem é livre.
 */
export function nextStop(panels: PanelBox[], scroll: number, direction: 1 | -1, view: number, max: number): number | null {
  const tall = panels.find(({ top, height }) => height > view + NEAR && scroll >= top - NEAR && scroll <= top + height - view + NEAR);
  if (tall) {
    const end = tall.top + tall.height - view;
    if (direction > 0 ? scroll < end - NEAR : scroll > tall.top + NEAR) return null;
  }
  const stops = panels.flatMap(({ top, height }) => (height > view + NEAR ? [top, top + height - view] : [top]));
  const reachable = [...new Set([...stops, max].map((stop) => Math.min(max, Math.round(stop))))].sort((a, b) => a - b);
  const next = direction > 0 ? reachable.find((stop) => stop > scroll + NEAR) : reachable.findLast((stop) => stop < scroll - NEAR);
  return next ?? null;
}

/** Tela mais próxima de onde a barra foi solta. `null` fora da landing, já no lugar ou no meio de um painel alto. */
export function nearestStop(tops: number[], scroll: number, view: number, max: number): number | null {
  if (!tops.length) return null;
  const stops = [...tops, max].map((stop) => Math.min(max, Math.round(stop)));
  const near = stops.reduce((best, stop) => (Math.abs(stop - scroll) < Math.abs(best - scroll) ? stop : best));
  const gap = Math.abs(near - scroll);
  return gap > NEAR && gap <= view / 2 ? near : null;
}
