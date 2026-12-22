"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/services/ownerRequest";

/** Carrega dados no mount e ignora respostas atrasadas. `load` precisa ser estável (módulo ou useCallback). */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setLoading(true);
    setError("");
    try {
      const result = await load();
      if (request === latest.current) setData(result);
    } catch (reason) {
      if (request === latest.current) setError(errorMessage(reason));
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    reload();
    return () => { latest.current++; };
  }, [reload]);

  return { data, setData, error, loading, reload };
}
