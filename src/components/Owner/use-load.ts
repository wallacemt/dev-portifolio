"use client";

import { useCallback, useEffect, useReducer, useRef, type SetStateAction } from "react";
import { errorMessage } from "@/services/ownerRequest";
import { initialLoad, readLoad, reduceLoad } from "./load-state";

/** Carrega dados no mount e ignora respostas atrasadas. `load` precisa ser estável (módulo ou useCallback). */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, dispatch] = useReducer(reduceLoad<T>, load, initialLoad<T>);
  const latest = useRef(0);
  const active = useRef<typeof load | null>(load);

  const setData = useCallback((data: SetStateAction<T | null>) => {
    dispatch({ type: "setData", source: load, data });
  }, [load]);

  const reload = useCallback(async () => {
    if (active.current !== load) return;
    const request = ++latest.current;
    dispatch({ type: "start", source: load, request });
    try {
      const data = await load();
      dispatch({ type: "success", request, data, at: Date.now() });
    } catch (reason) {
      dispatch({ type: "failure", request, error: errorMessage(reason) });
    }
  }, [load]);

  useEffect(() => {
    active.current = load;
    void reload();
    return () => { active.current = null; };
  }, [load, reload]);

  return { ...readLoad(state, load), setData, reload };
}
