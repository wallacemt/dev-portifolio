import { useState, type ReactNode } from "react";

export const checkboxClass = "size-4 shrink-0 cursor-pointer accent-[#d98cf0]";

/** Seleção em lote. Só vale o que está à vista: nada escondido pela busca é alterado. */
export function useSelection(visible: string[]) {
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());
  const selected = visible.filter((key) => marked.has(key));
  return {
    selected,
    total: visible.length,
    has: (key: string) => marked.has(key),
    toggle: (key: string) => {
      const next = new Set(marked);
      if (!next.delete(key)) next.add(key);
      setMarked(next);
    },
    toggleAll: () => setMarked(new Set(selected.length === visible.length ? [] : visible)),
    clear: () => setMarked(new Set()),
  };
}

/** "Selecionar todos" e as ações para o que foi marcado, presa no topo enquanto a lista rola. */
export function BulkBar({ selection, children }: { selection: ReturnType<typeof useSelection>; children: ReactNode }) {
  const { selected, total, toggleAll } = selection;
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-roxo600 px-3 py-2">
      <label className="flex min-h-8 cursor-pointer items-center gap-3 text-sm">
        <input
          type="checkbox" className={checkboxClass} checked={selected.length === total} onChange={toggleAll}
          ref={(input) => { if (input) input.indeterminate = selected.length > 0 && selected.length < total; }}
        />
        <span role="status" className="tabular-nums">{selected.length ? `${selected.length} de ${total} selecionados` : `Selecionar todos (${total})`}</span>
      </label>
      {selected.length > 0 && <div className="flex flex-wrap gap-2 sm:ml-auto">{children}</div>}
    </div>
  );
}
