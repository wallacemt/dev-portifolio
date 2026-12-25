import { flushSync } from "react-dom";

const NAME = "film";

/**
 * A imagem do cartaz cresce até a tela da ficha e volta para o lugar ao fechar.
 * `find` devolve o quadro do cartaz (ou `null`, se ele não estiver na página). A tela da ficha já tem o nome no CSS.
 */
export function moveFilm(find: () => HTMLElement | null, update: () => void, closing = false) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  const mark = (name: string) => find()?.style.setProperty("view-transition-name", name);
  if (!closing) mark(NAME);
  const move = document.startViewTransition(() => {
    flushSync(update);
    mark(closing ? NAME : "none");
  });
  move.finished.finally(() => mark("none"));
  // Um segundo clique no meio do caminho cancela a transição, não a troca.
  move.ready.catch(() => {});
}
