import { ArrowDownIcon } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import Photo from "@/components/Visitor/Photo";
import { FormSpecimen } from "./FormSpecimen";
import "./design-system.css";

/** A versão viva de `docs/design-system.md`: os componentes são os mesmos do site. */

const COLORS = [
  ["Noite", "#0f0624", "fundo"],
  ["Quarto", "#1d0b3e", "superfície"],
  ["Cortina", "#2d1059", "superfície elevada"],
  ["Púrpura", "#8a43d6", "brilhos"],
  ["Lilás", "#d9b8ff", "links e foco"],
  ["Marfim", "#fbf3e8", "texto"],
  ["Névoa", "#bfb0cf", "texto secundário"],
  ["Âmbar", "#ffb865", "ação"],
  ["Brasa", "#ff6a4d", "destaque"],
  ["Tinta", "#241044", "texto sobre âmbar"],
];

const GLASS = [
  ["ds-glass-base", "Vidro comum", "16px · saturação 1.5"],
  ["ds-glass-menu", "Menu", "18px · saturação 1.4"],
  ["ds-glass-pocket", "Ilha do celular", "20px · saturação 1.7"],
  ["ds-glass-panel", "Painel sobre pintura", "14px · saturação 1.3"],
];

const EFFECTS = [
  ["Pintura viva", "Nuvens, água e folhas se movem por uma máscara em WebGL."],
  ["Hora e clima reais", "O site escurece com a noite de Salvador e chove quando chove lá."],
  ["Janela em profundidade", "O palco segue o ponteiro; ao rolar, a câmera se aproxima."],
  ["Abajur", "Apagado é outra pintura por cima, não uma sombra."],
  ["Luz do ponteiro", "Botões e cartões acendem onde o mouse está."],
  ["Coreografia", "Cada item sobe 85 ms depois do anterior; o título sai de trás de uma máscara."],
  ["Cores que escorrem", "A imagem na tela tinge a parede, desfocada em modo screen."],
  ["Estrela do clique", "Uma fagulha âmbar de 0,55 s em cada clique."],
];

function Section({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <section className="grid gap-5">
      <header className="grid gap-2">
        <h2 className="font-principal text-3xl md:text-4xl">{title}</h2>
        <p className="max-w-2xl text-muted-foreground">{lead}</p>
      </header>
      {children}
    </section>
  );
}

export function DesignSystem() {
  return (
    <div lang="pt-BR" className="mx-auto grid w-full max-w-5xl gap-20 py-10">
      <header className="grid gap-4">
        <h1 className="font-principal text-5xl leading-none md:text-7xl">Design system</h1>
        <p className="max-w-2xl text-lg text-foreground/90">
          Uma noite em Salvador: quarto de abajur, janela para o mar e cartaz de concerto. Tudo nesta página é o componente que o site usa.
        </p>
      </header>

      <Section title="Cores" lead="Roxo e marfim fazem o lugar; o âmbar aparece só onde há ação ou escolha.">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COLORS.map(([name, value, use]) => (
            <li key={value} className="lit grid gap-1 rounded-xl bg-card p-3">
              <span className="h-14 rounded-lg border border-border" style={{ background: value }} />
              <strong className="text-sm">{name}</strong>
              <code className="text-xs text-muted-foreground">{value}</code>
              <span className="text-xs text-muted-foreground">{use}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Tipografia" lead="Bodoni Moda nos títulos, como num programa de concerto; Libre Franklin no texto.">
        <div className="lit grid gap-4 rounded-2xl bg-card p-6">
          <p className="font-principal text-6xl leading-none">Ag Salvador</p>
          <p className="font-principal text-3xl italic">A janela para o mar</p>
          <p className="max-w-xl">Libre Franklin no corpo: leitura confortável, rótulos em 600 e apoio em 85%.</p>
          <p className="text-sm text-muted-foreground">Títulos: clamp(2.1rem, min(5vw, 8.2svh), 4rem), linha 1.04.</p>
        </div>
      </Section>

      <Section title="Vidro" lead="Brilho em diagonal, tinta roxa, desfoque, borda de marfim e um fio de luz em cima.">
        <div className="ds-window">
          <Photo src="/hero/paisagem-por-do-sol.jpg" alt="Pôr do sol pintado sobre a orla" fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
          {GLASS.map(([name, label, detail]) => (
            <div key={name} className={`ds-glass ${name}`}>
              <strong>{label}</strong>
              <span>{detail}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Botões" lead="Um principal por tela. A luz segue o ponteiro por dentro.">
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="btn btn-primary">
            Ver projetos
            <ArrowDownIcon aria-hidden="true" weight="bold" className="btn-icon" />
          </button>
          <button type="button" className="btn btn-outline">Falar comigo</button>
          <button type="button" className="btn btn-quiet">Currículo</button>
          <button type="button" className="btn btn-outline" disabled>Indisponível</button>
        </div>
      </Section>

      <Section title="Formulários" lead="Nenhum campo padrão do navegador.">
        <div className="lit rounded-2xl bg-card p-6">
          <FormSpecimen />
        </div>
      </Section>

      <Section title="Efeitos e movimento" lead="Tudo para quando a pessoa pede menos movimento, e o que está longe da vista não anima.">
        <ul className="grid gap-3 sm:grid-cols-2">
          {EFFECTS.map(([name, text]) => (
            <li key={name} className="lit rounded-2xl bg-card p-5">
              <h3 className="font-principal text-xl">{name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
