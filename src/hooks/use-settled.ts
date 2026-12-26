import { useEffect, useState } from "react";

/** Verdadeiro depois que a página terminou de carregar: a hora de buscar o que é só enfeite, sem disputar a rede com a cena. */
export function useSettled() {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (document.readyState === "complete") return setSettled(true);
    const done = () => setSettled(true);
    addEventListener("load", done, { once: true });
    return () => removeEventListener("load", done);
  }, []);
  return settled;
}
