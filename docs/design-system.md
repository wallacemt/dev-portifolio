# Design system — Portfólio de Wallace

Uma noite em Salvador: quarto iluminado por abajur, paisagem atrás da janela, cartaz de concerto.
A versão viva, com os componentes reais, está em `/design-system`.

> Vale para a área pública (classe `.visitor`) e para o admin da rádio. O admin do portfólio tem tema próprio.

## Princípios

1. **Lugar antes de interface.** Cada tela é um cômodo ou um lugar pintado; o conteúdo mora na pintura.
2. **Âmbar só onde há ação ou destaque.** O resto é roxo e marfim.
3. **Luz, não sombra dura.** O ponteiro acende botões e bordas; o abajur apagado é outra pintura, não um filtro.
4. **Nada do navegador.** Campos, listas, cursores e rolagem são desenhados.
5. **Movimento é opcional.** Tudo para com `prefers-reduced-motion`, e telas longe da vista não animam.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--textura-roxo-5-hex` | `#0f0624` | Fundo da página |
| `--textura-roxo-4-hex` | `#1d0b3e` | Superfície |
| `--textura-roxo-3-hex` | `#2d1059` | Superfície elevada |
| `--card` | `#1a0c36` | Cartões e menus |
| `--textura-roxo-2-hex` | `#8a43d6` | Barra de rolagem, brilhos |
| `--textura-roxo-1-hex` | `#c99bff` | Luz lilás de borda |
| `--textura-roxo-1-1-hex` | `#d9b8ff` | Links e foco |
| `--foreground` | `#fbf3e8` | Texto (marfim) |
| `--muted-foreground` | `#bfb0cf` | Texto secundário |
| `--border` | `#fbf3e81f` | Linhas |
| `--ambar` | `#ffb865` | Ação, escolhido, seleção de texto |
| `--Destaque` | `#ff6a4d` | Brasa |
| Tinta sobre âmbar | `#241044` | Texto em botão principal |
| Erro | `#ffb3a1` | Validação |
| Fitas | `#c51b68`, `#ffc23d`, `#1f62cf` | Fitas do Bonfim do hero |

Fundo comum das páginas (`.visitor-ground`):

```css
radial-gradient(60vw 50vh at 88% 8%, #f2703d1f, transparent 70%),
radial-gradient(70vw 60vh at 5% 95%, #8a43d62e, transparent 70%),
linear-gradient(#150a2c, #0f0624)
```

## Tipografia

| Papel | Fonte | Variável |
|---|---|---|
| Títulos | **Bodoni Moda** (500, itálico disponível), `letter-spacing: -0.012em` | `--font-title`, classe `.font-principal` |
| Texto | **Libre Franklin** | `--font-textBody` |

| Nível | Tamanho |
|---|---|
| Nome no hero | `clamp(2.6rem, 5vw, 5.4rem)`, linha 0.98, `-0.02em` |
| Título de tela | `clamp(2.1rem, min(5vw, 8.2svh), 4rem)`, linha 1.04, `text-wrap: balance` |
| Texto | `1rem`; rótulos `0.95rem` 600; apoio `0.85rem` |

Campos usam 16px para o iPhone não aproximar a página.

## Vidro (glassmorphism)

O menu do hero e os painéis sobre pinturas são vidro roxo: deixam a arte passar e continuam legíveis.

```css
.glass {
  background: linear-gradient(135deg, #ffd9b01a, transparent 55%), #1d0b3e99; /* brilho + tinta */
  backdrop-filter: blur(16px) saturate(1.5);
  border: 1px solid #fbf3e81f;
  box-shadow: 0 8px 32px -12px #00000080, inset 0 1px 0 #ffffff24; /* sombra + fio de luz */
}
```

| Variação | Fundo | Desfoque |
|---|---|---|
| Menu (`.nav-glass`) | `135deg #ffffff14 → 55%`, `#1a0838bf` | `18px`, saturação 1.4 |
| Ilha no celular (`.pocket`) | `135deg #ffffff24 → 46%`, `#1f0d3f8c`, raio 26px | `20px`, saturação 1.7 |
| Painel sobre pintura (`.street-text`) | `#1a083866`, raio 24px | `14px`, saturação 1.3 |
| Véu de menu aberto | `#0f06248c` | `7px` |

Com `prefers-reduced-transparency`, o fundo vira `#1a0838` opaco.

## Forma e profundidade

- Raios: `99px` (botões e fichas), `24–30px` (painéis de vidro), `10–14px` (campos e cartões), `2–6px` (objetos pintados).
- Sombra: `--shadow-soft: 0 1px 2px #05010f4d, 0 18px 44px -22px #05010fb3`. Sempre em `#05010f`, nunca preto puro.
- Curva: `--soft: cubic-bezier(0.2, 0.8, 0.2, 1)`.

## Componentes

### Botões (`.btn`)
Altura mínima 48px, raio 99px, peso 600. A luz segue o ponteiro (`--mx`, `--my`); ao apertar, `scale(0.975)`.

| Classe | Aparência |
|---|---|
| `.btn-primary` | Degradê âmbar `#ffd9a3 → #ffb865 → #f79a5b`, texto `#241044`; um por tela |
| `.btn-icon` | Disco escuro 34px dentro do principal |
| `.btn-outline` | Borda `#fbf3e840` sobre `#1d0b3e59`, luz lilás |
| `.btn-quiet`, `.link-line` | Só o fio sublinhado, que encurta e fica âmbar |

### Cartão que acende (`.lit`)
Borda de 1px feita com gradiente radial de `#ffc98a` → lilás → marfim, centrado no ponteiro, por máscara `exclude`.

### Formulários (`Visitor/Form`)
`Field`, `Input`, `Choices`, `Picker`, `Check`. Campo com 52px, borda em 38% do texto, fundo em 6%; no foco, borda âmbar e anel de 3px. A cor vem de `--form-ink` e `--form-mark`, para valer no escuro e no papel.

### Menu
Pílula de vidro flutuante, que se recolhe ao descer (`[data-tucked]`). No celular, ilha que se abre.

## Efeitos

| Efeito | Onde | Como |
|---|---|---|
| Pintura viva | Paisagens | WebGL com máscara: vermelho nuvens, verde água, azul folhagem (`Living/LivingImage.tsx`) |
| Hora e clima reais | Site todo | `--night` de 0 a 1; chuva pela leitura da rádio (Open-Meteo de reserva) |
| Parallax da janela | Hero | `--px`, `--py` movem palco e vista; rolar aproxima a câmera (`--leave`) |
| Cortina de abertura | Hero | Canvas com pano e moldura de teatro |
| Abajur | Hero | Duas pinturas, acesa e apagada |
| Farol, estrelas, poeira | Janela | Animações CSS |
| Fitas tremulando | Nome | Cetim em gradientes + `skewY` |
| Estrela do clique | Página | `.click-star`, 0,55s |
| Cursores | Página | Ponta marfim; arco, pincel e mão de carinho na cena |
| Entrada em coreografia | Telas | `.act` com atraso `--i * 85ms`; `.act-title` sobe de trás de máscara |
| Cores que escorrem | Cinema e TV | Cópia desfocada da imagem em `screen`, opacidade 0.42 |
| Som | Rádio e objetos | Web Audio por `output(ac).effects` |

## Layout

- Cada seção é uma tela (`.panel`, `100svh`, até 72rem), uma por gesto.
- Em pé (`max-aspect-ratio`): arte em tela cheia e texto embaixo.
- Listas no celular viram trilho lateral (`.rail`, `overflow: auto hidden`).
- Menu fixo: 88px de respiro no topo.

## Imagens

Pinturas digitais quentes, 2400×1600 ou mais, sem texto nem marcas. Variações (dia, pôr do sol, noite, chuva) com o mesmo enquadramento.

## Acessibilidade

Foco sempre visível (`2px` lilás, afastado 2px); alvos de 44px ou mais; contraste de texto sobre vidro garantido pela tinta opaca do fundo.

## Como reaproveitar em outra tela

1. Cores, `--soft`, `--shadow-soft` e as duas fontes.
2. Fundo `.visitor-ground` (ou uma pintura escurecida).
3. Painéis em vidro, ações em `.btn`, listas em cartões `.lit`.
4. Âmbar só na ação principal e no que está escolhido.

## Telas de administração

Referência viva: o `/admin` da rádio. O owner do portfólio segue o mesmo padrão quando for refeito.

- **Entrada:** pintura de um lado, painel de vidro do outro.
- **Listas:** mais recentes primeiro, sempre com a data de criação ou atualização ("há 3 minutos", exata ao passar o mouse).
- **Volume:** 10, 20 ou 50 por vez, à escolha de quem usa, com "carregar mais".
- **Barra da lista:** busca, ordem ou filtro e a ação principal, fixa no topo ao rolar.
- **Criar, editar e confirmar:** em janela sobre a página, nunca em formulário solto nem em `confirm()`.
- **Arquivos:** área própria para tocar ou arrastar.
- **Movimento:** linhas surgem ao chegar à tela, abas sobem suavemente; carregando, o gato cochila sobre linhas que respiram.
