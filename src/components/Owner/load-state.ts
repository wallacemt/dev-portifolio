import type { SetStateAction } from "react";

type Source<T> = () => Promise<T>;

interface LoadState<T> {
  source: Source<T>;
  request: number;
  pending: boolean;
  data: T | null;
  error: string;
  updatedAt: number | null;
}

type LoadAction<T> =
  | { type: "start"; source: Source<T>; request: number }
  | { type: "success"; request: number; data: T; at: number }
  | { type: "failure"; request: number; error: string }
  | { type: "setData"; source: Source<T>; data: SetStateAction<T | null> };

export function initialLoad<T>(source: Source<T>): LoadState<T> {
  return { source, request: 0, pending: true, data: null, error: "", updatedAt: null };
}

export function reduceLoad<T>(state: LoadState<T>, action: LoadAction<T>): LoadState<T> {
  if (action.type === "start") {
    const current = action.source === state.source ? state : initialLoad(action.source);
    return { ...current, request: action.request, pending: true, error: "" };
  }

  if (action.type === "setData") {
    if (action.source !== state.source) return state;
    const data = action.data instanceof Function ? action.data(state.data) : action.data;
    return { ...state, data };
  }

  if (action.request !== state.request) return state;
  if (action.type === "failure") return { ...state, pending: false, error: action.error };
  return { ...state, pending: false, data: action.data, error: "", updatedAt: action.at };
}

export function readLoad<T>(state: LoadState<T>, source: Source<T>) {
  const { pending, data, error, updatedAt } = state.source === source ? state : initialLoad(source);
  const hasRead = updatedAt !== null || data !== null;
  return { data, error, updatedAt, loading: pending && !hasRead, refreshing: pending && hasRead };
}
