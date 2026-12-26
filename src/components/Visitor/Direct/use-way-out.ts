"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { openCurtain } from "../Hero/curtain-state";

/** Sair de uma tela aberta pelo endereço leva para o quarto, já com a cortina aberta. */
export function useWayOut(home: string) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  useEffect(() => router.prefetch(home), [router, home]);
  const leave = useCallback(() => {
    openCurtain();
    setLeaving(true);
    router.push(home);
  }, [router, home]);
  return { leaving, leave };
}
