/** Textos do leitor de tela; os padrões do dnd-kit são em inglês e leem os ids. */
export const sortableTexts = (titles: Map<string, string>) => {
  const name = (id: string | number) => titles.get(String(id)) ?? "item";
  return {
    screenReaderInstructions: { draggable: "Espaço pega o item, as setas movem, espaço solta e Esc cancela." },
    announcements: {
      onDragStart: ({ active }: { active: { id: string | number } }) => `${name(active.id)} selecionado.`,
      onDragOver: ({ active, over }: { active: { id: string | number }; over: { id: string | number } | null }) => (over ? `${name(active.id)} sobre ${name(over.id)}.` : undefined),
      onDragEnd: ({ active }: { active: { id: string | number } }) => `${name(active.id)} solto.`,
      onDragCancel: ({ active }: { active: { id: string | number } }) => `Movimento de ${name(active.id)} cancelado.`,
    },
  };
};
