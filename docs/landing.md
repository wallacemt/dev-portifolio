# Landing e páginas internas: como alterar e expandir

As [páginas internas](#páginas-internas) usam as mesmas peças. A landing tem duas partes:

- **Hero** (`src/components/Visitor/Hero/`): o quarto em Salvador, com hora real, som e objetos.
- **Seções** (`src/components/Visitor/Landing/`): uma lista em `landing-sections.tsx`.

## Seções

`LANDING_PANELS` define as telas e a ordem delas. Cada tela tem uma seção, ou duas quando são curtas (Trajetória e números). Cada seção carrega sozinha: se uma falhar ou demorar, as outras continuam.

| Quero | Faço |
|---|---|
| Reordenar | Mudo a posição na lista |
| Tirar | Removo o item da lista |
| Esconder quando não há conteúdo | O `Component` devolve `null` |
| Adicionar | Sigo os passos abaixo |

### Uma tela por seção

Cada item da lista vira um `Panel` com a altura do dispositivo. Se o conteúdo não couber, o painel cresce.

| Onde | Como a página anda |
|---|---|
| Computador com mouse, a partir de 1024×600 | Um gesto da roda ou do teclado leva à próxima tela (`stage.tsx`). Painel mais alto que a tela rola livre até o fim |
| Toque | Encaixe do próprio navegador (`scroll-snap`, em `stage.css`) |
| Janela baixa ou menos movimento | Rolagem comum |

Para o conteúdo caber, use medidas ligadas à altura (`svh`), como em `.string-row`. No celular, prefira o trilho lateral (`rail`) a empilhar cartões. Confira em 1440×900, 1366×650, 768×1024, 375×812 e 375×667.

**Em pé (celular e tablet)** a tela não encolhe a versão deitada: a arte ocupa a tela inteira e o texto fica embaixo, sobre a parte que escurece. Quem decide é a proporção da janela (`max-aspect-ratio`), não a largura, para o celular deitado receber a cena larga. No hero, o tablet deitado também usa essa versão, e o quarto é mais largo que a tela: abre com a janela no centro (`WINDOW`, em `scene.config.ts`) e se percorre de lado (`Hero/use-room-pan.ts`). No cinema, os projetos viram fichas lado a lado, e passar a ficha troca o filme.

Trilho que rola de lado: sempre `overflow: auto hidden`, nunca `overflow-x: auto` sozinho. Com qualquer sobra na vertical, o trilho prende o dedo e a página não rola. Marque-o com `data-lenis-prevent-horizontal`: é isso que também o deixa arrastável com o mouse (`Atmosphere/drag-rails.ts`).

**Coreografia:** marque o elemento com `act` e dê a ordem de entrada em `--i`. O movimento padrão é subir; `act-title` sobe de trás de uma máscara. Tudo isso fica em `stage.css`, e as animações próprias de cada cena, em `scenes.css`; não use `whileInView` nas seções.

### Adicionar uma seção (ex.: ebooks, cursos, roupas)

1. Crie o visual em `Landing/_components/<nome>-section.tsx`. Para uma seção com pintura, copie `latest-video-section.tsx` e veja "Cenas pintadas".
2. Se os dados vêm da API, crie a busca em `src/services/`.
3. Adicione os textos no backend, em `src/i18n/<idioma>.json`, chave `landing`, nos 8 idiomas, e o tipo em `LandingTexts` (`src/services/uiTexts.ts`).
4. Registre na lista:

```tsx
{
  id: "ebooks",
  anchor: "ebooks", // para links "#ebooks"
  sections: [
    {
      id: "ebooks",
      Component: ({ language }) =>
        withRetry(language, "sectionError", () => getEbooks(language), (ebooks, texts) =>
          ebooks.length ? <EbooksSection ebooks={ebooks} texts={texts} /> : null,
        ),
    },
  ],
},
```

Para vender, comece com imagem, texto, preço e link para uma plataforma de venda. Carrinho, pagamento e estoque pedem um projeto próprio, não uma seção.

### Cenas pintadas (cinema e TV)

Os projetos passam em um cinema ao ar livre e o último vídeo, na TV do quarto. As duas usam `PaintedStage`: uma pintura com uma tela em branco, e o conteúdo de verdade por cima. A cor do que está na tela ilumina a parede.

Cada cena tem duas artes em `painted-scenes.ts`: `wide` (janela deitada, texto ao lado) e `tall` (celular e tablet em pé, texto embaixo). Para trocar uma arte:

1. A tela em branco precisa ser vista de frente, em 16:9, sem nada na frente dela.
2. Salve em `public/landing/`, com nome novo se a antiga já foi publicada.
3. Meça a tela em pixels e atualize `screen`.

Em pé, quando falta altura para o texto, a arte sobe e escurece atrás dele. Os limites são `--text-h` e `--lift-max`, no início do `scenes.css`: ajuste-os se o texto da seção crescer.

- **Cinema** (`featured-projects-section.tsx`): mostra a capa e as capturas de cada projeto, na ordem do painel. Tocar na tela passa para a próxima.
- **TV** (`latest-video-section.tsx` e a página de vídeos): os botões pintados funcionam. O de cima liga e desliga, o de baixo troca de canal; o estado fica em `Videos/_components/television.tsx`. O YouTube só carrega depois do clique. O gato em cima dela é um sprite (`VisitingCat`), não faz parte da pintura.

### Sobre

A foto, a frase e o texto ficam em `Abbout/` (`Portrait.tsx`, `about.css`). As fotos vêm do painel (**Fotos**): ordem, descrição e recorte 4:5, sempre com ao menos uma. As de `public/landing/retrato-*.jpg` são as iniciais e a reserva se a API falhar. As cordas que tocam só aparecem sobre `retrato-violino.jpg`, onde foram medidas; a frase é o texto `landing` do backend e o resumo vem do painel (**Conta**). Os botões e o currículo ficam só no hero.

As fotos passam sozinhas a cada 6,5 s, com uma fusão lenta. Param com o mouse, o foco, o botão de pausa ou fora da tela, e não andam para quem pede menos movimento. Para incluir uma foto, ponha o arquivo em `public/landing/` e um item na lista de `Abbout/index.tsx`.

### Recados (avaliações)

Os arquivos ficam em `Visitor/Reviews/`. Na landing, um varal de cordéis (`Clothesline.tsx`) anda sozinho com os 24 recados mais recentes; para com o mouse, o foco, um recado aberto ou o botão de pausa, e pode ser arrastado (`use-moving-line.ts`). Com menos de 4 recados, ou com movimento reduzido, ele fica parado. "Ver todos" leva a `/watch/<idioma>/reviews`, com filtros na URL e 24 recados por vez (`review-wall.tsx`). Quem escreve escolhe a figura e a cor do papel, com prévia (`review-form.tsx`). As figuras ficam em `woodcut.tsx` (três em SVG e doze em `public/reviews/xilogravuras.webp`, folha 4×3) e as cores, em `review-dialog.tsx`. As duas listas precisam ser iguais às de `REVIEW_FIGURES` e `REVIEW_COLORS`, no `reviewValidation.ts` do backend. Recado sem escolha recebe uma combinação pela posição.

Todo recado chega como pendente e só aparece depois de publicado em `/owner/reviews`. Depois de publicado, o texto e o cargo são traduzidos pela fila do backend; nome e link, nunca. Quem lê pode trocar entre a tradução e o original (`review-text.tsx`).

### Fundos

Cada seção sem pintura tem um fundo próprio em `backdrops.tsx`, posto como primeiro item do painel.

### Trajetória

Uma partitura (`journey-section.tsx`): cada trabalho ou formação é uma nota que começa no mês de início e dura o mesmo que a etapa. O conteúdo vem do painel, em **Experiência** e **Formação**, até 8 etapas; trabalhos têm prioridade. Sem data de fim, ou com a formação não concluída, a nota vai até hoje. O logotipo vem da formação, e os números sobem até o valor quando a tela aparece (`tally.tsx`). As contas ficam em `journey.ts`, testadas em `tests/journey.test.js`.

### Certificações e selos

Medalhas penduradas em fitas do Bonfim (`awards-section.tsx`), com o conteúdo de **Certificações** (até 4) e **Badges** (até 5). Certificação vencida sai da landing sozinha. O link leva à credencial. As medalhas e os selos podem ser puxados como elástico (`pull.tsx`, com a mola em `lib/elastic.ts`); arrastar não abre o link. Em selo com título "Programa - Nome", o nome aparece em destaque e o programa, embaixo.

### Dados para recrutadores

A tela de contato mostra a que você está aberto e o prazo de resposta (os dois vêm de **Conta**), além da cidade, que é um texto do backend (`landing.basedIn`).

### Cordas da stack

Cada tecnologia é uma corda (`skills-highlights-section.tsx`): quanto mais projetos, mais grave, mais grossa e mais à direita fica a marcação. Clicar ou tocar em uma corda sempre soa; passar o mouse por cima só soa com o som do site ligado. O nome leva aos projetos daquela tecnologia.

### Além do código

O conteúdo vem do painel, em **Interesses**: uma sala por categoria (`beyond-code-section.tsx`) e um quadro por item, que passa sozinho a cada 6 s. Todo item ativo aparece: primeiro os "No momento", depois os favoritos e o resto. Categoria vazia não aparece.

A primeira sala, **Meus desenhos**, não vem do painel: são as 5 postagens mais recentes de @wstm_arts no Instagram, lidas pela API (`GET /utilis/drawings`, cache de 1 hora) e as mesmas do cavalete do hero. Desenho novo aparece sozinho depois de postado; o título é a primeira linha da legenda ou, sem texto, a data. Cada um leva à postagem, e o último quadro, à conta. Sem token ou com a lista vazia, a sala some e o cavalete vira um link para a conta.

O quadro é achado pelo título em `interest-art.ts` e fica em `public/interests/quadros/`. São pinturas que lembram a obra, sem capa nem personagem oficial. Título novo sem quadro usa o objeto da categoria (`CATEGORY_OBJECT`); renomear um item no painel exige ajustar o título nesse arquivo. O player do Spotify só carrega depois do clique.

## Hero

Quase tudo está em `Hero/scene.config.ts`.

### Trocar a arte

1. Substitua os arquivos em `public/hero/`: o quarto (`ROOM`) e a paisagem atrás da janela (`VIEW`). Cada quarto tem a versão com o abajur aceso (`on`) e apagado (`off`); cada paisagem, a limpa (`clear`) e a chuvosa (`rain`), nas três luzes: dia, pôr do sol (`sunset`) e noite. Todas precisam ter o **mesmo enquadramento**: uma se dissolve na outra. Entregue em 2400×1600 ou mais: abaixo disso o quarto fica borrado em telas grandes.
2. Se a arte antiga já foi publicada, use um **nome de arquivo novo** e atualize o `scene.config.ts`: as imagens ficam em cache por um ano.
3. Se os objetos mudaram de lugar, meça as posições em pixels sobre a arte e atualize `WINDOW`, `KNOB`, `OBJECTS` e `CAT`. Se o tamanho da arte mudou, atualize `ART`.
4. O desenho no cavalete (`EASEL_SHEET`), o navegador no computador (`SCREEN_SHEET`), o visor do rádio (`DISPLAY`) e a folha de música (`SCORE_SHEET`) são inclinados por CSS: `clip` são os cantos do objeto na pintura e `matrix`, a inclinação. Se a arte mudar, meça de novo esses cantos. O computador mostra o projeto atualizado mais recentemente, com o endereço na barra: `landingImage` ou, sem ela, a capa, e abre `landing` ou o app (`Hero/latest-project.ts`). A dica do rádio tem posição própria em `hero.module.css` (`.hint`). A luz do farol (`.lighthouse`) é medida sobre a paisagem.

### Adicionar um objeto

1. Adicione o item em `OBJECTS`, com `id` e `rect`. Se ele não está pintado na arte, coloque um PNG transparente em `public/hero/` e informe `image`.
2. Inclua o `id` no tipo `ObjectId`.
3. Dê a ele um destino (`href: "#ebooks"`) ou uma reação em `actions`, no `HeroScene.tsx`.
4. Adicione o rótulo em `hero.scene.<id>` nos 8 idiomas do backend e em `SCENE_FALLBACK`. Ele é o nome lido por leitores de tela.

### Folha de música

A folha ao lado da mesa guarda as notas que a pessoa toca, nas cordas do violino ou na própria folha: mais alto no papel, nota mais aguda. Cheia, ela toca a melodia e vira a página. Contas em `Hero/score.ts` (testado em `tests/score.test.js`), estado em `use-score.ts` e desenho em `MusicSheet.tsx`.

### Rádio

A estação é a **Rádio Olavo, 71.1 FM** (frequência fictícia). Nome, frequência e capa mudam só em `Radio/station.ts`; a capa é `public/radio/capa.jpg`. O visor (`RadioDisplay.tsx`) é o mesmo no hero e no rádio de perto: ao ligar, o ponteiro corre o mostrador até achar a estação e depois mostra a música e o sinal de ao vivo.

**Rádio de perto** (`RadioView.tsx`): tela cheia com o rádio no beiral e a paisagem desfocada. Abre pelo rádio do hero ou pelo botão do tocador, em qualquer página. O botão da esquerda é o volume, o da direita sintoniza de novo e as teclas ligam e pausam. Parado, os controles somem e a tela do aparelho não apaga.

`Visitor/Radio/` toca em todas as páginas e só para quando a pessoa desliga. A rádio é um app à parte (repositório `radio-olavo-app`): o site só toca `GET /stream` da API dela (`RADIO_API`, em `Radio/station.ts`), e todo mundo ouve a mesma música no mesmo instante. Se ela não responder, o tocador se esconde. O estado vive fora do React (`radio.ts`): trocar de página ou de idioma não interrompe o som. Depois de recarregar, ela volta no primeiro clique, porque o navegador não deixa tocar antes.

- **Volume:** tudo sai por um lugar só (`output`, em `Hero/scene-audio.ts`): efeitos passam por um limitador, e o controle do tocador vale para música, ambiente e efeitos. Som novo se liga a `output(ac).effects`, nunca a `ac.destination`. Use `musicGain`, não `audio.volume`, que não funciona no iPhone e no iPad. Vídeos do YouTube começam no volume do site.
- **Músicas e locutor:** geridos no admin da própria rádio (`radio.wallacedev.com.br/admin`).
- **Lugar do tocador:** o disco se arrasta (`use-dock.ts`), cola no lado mais perto e se esconde em uma aba ao ser empurrado para fora ou pelo X. As setas do teclado também o movem. As contas ficam em `dock.ts`; a posição e o volume ficam guardados no navegador.
- **O que está tocando** vem de `GET /now`, já com o atraso da transmissão descontado; o site pergunta de novo só na troca de música. Desligar ou dar a vez a um vídeo solta a conexão, e voltar é sempre ao vivo. As contas de tempo ficam em `tuner.ts`, testadas em `tests/radio.test.js`.
- **Fora do ar** (desligada no admin, sem armazém ou API caída), o tocador avisa e fica o som do ambiente. Enquanto o som estiver ligado, o site tenta de novo. Sinal perdido é outra coisa: 8 segundos parado e ele sintoniza de novo sozinho.
- **Locutor:** entre uma música e outra o Byte fala (`talking`, em `/now`). O visor mostra o nome dele e o link do YouTube Music some.
- **Ouvintes:** o número (`listeners`) aparece no visor grande, na barra do rádio de perto e no painel do tocador (`Audience.tsx`), e se atualiza a cada 20 segundos com a página à vista.
- O áudio usa `crossOrigin` e a API precisa liberar o domínio do site no CORS: sem isso, o navegador entrega silêncio, sem erro.
- Um vídeo tocando pausa a rádio (`use-video-yield.ts`).
- O cartão liga e desliga, lista o que a rádio já tocou e leva à música inteira no YouTube Music, por busca de título e artista (`credit.ts`).
- Fechar o cartão com o nome da faixa faz ele não abrir mais sozinho.

As músicas são gravações comerciais: ponha a rádio no ar em produção só com a licença resolvida.

### Som de cada seção

`Panel` recebe `cue`: o som toca quando a tela aparece, se o som do site estiver ligado, e a música baixa um pouco. Os sons são gerados no navegador, em `Radio/cues.ts`; agulha, violino e gato, em `Hero/scene-audio.ts`. Mar e chuva são gravações em `public/audio/ambience/`, baixadas só quando o som liga e emendadas no navegador para repetir sem tranco. Vêm do Freesound em CC0: [693389](https://freesound.org/s/693389/) (mar) e um trecho de [856405](https://freesound.org/s/856405/) (chuva). Para trocar, mantenha perto de -20 LUFS e use um nome de arquivo novo.

### Imagens que se mexem

`LivingImage` (`Visitor/Living/`) desenha a pintura com WebGL e move só o que a máscara marca: mar, nuvens e folhas. A máscara é um PNG do mesmo enquadramento da arte (`mascara-*.png`). Trocou a arte, refaça a máscara. Sem WebGL, sem placa de vídeo ou com menos movimento, fica a imagem parada; a animação só começa depois que a página carrega.

### Vista da janela

Clicar na janela do hero abre a paisagem em tela cheia (`WindowView.tsx`). Dá para olhar em volta com o mouse, o dedo ou as setas, e chegar perto ou recuar com a roda, a pinça, os botões ou `+` e `-`. Recuando tudo, a pintura aparece inteira de alto a baixo; nos lados, o reflexo dela continua o horizonte (`flank`), então arte nova não precisa de sobra. O mar ou a chuva tocam ao abrir, mesmo com a rádio desligada (`gaze` e `hush`, em `Radio/radio.ts`), e a música vira fundo; as contas ficam em `look-around.ts`, testadas em `tests/look-around.test.js`. Sem ninguém mexer, os controles somem e a vista passeia sozinha. Esc fecha.

### Endereços diretos

`/radio`, `/janela` e `/desenhos` abrem a tela cheia de cada um, no idioma da pessoa. Há atalhos também para as outras páginas (`/projetos`, `/contato`…): a lista é `lib/short-links.ts`, testada em `tests/short-links.test.js`. As páginas usam as mesmas telas do quarto, montadas em `Visitor/Direct/`; fechar leva à landing já com a cortina aberta. A tela `/radio` tenta tocar sozinha; se o navegador não deixar, toca no primeiro toque.

### Telas de erro

Em `Visitor/Lost/`. No **404** o rádio está em 40.4 FM, só com chiado, e cada volta do botão sintoniza uma página do site (`frequencies.ts`). No **500** faltou luz no quarto, e acender o abajur tenta de novo. `global-error.tsx` cobre a falha do próprio layout, como a API fora do ar. Os textos, nos 8 idiomas, ficam em `lib/error-texts.ts`.

### Pessoas, barcos e aves

`Living/Life.tsx` põe figuras sobre as pinturas: `ShoreLife` na praia e `StreetLife` na rua. Posições e tamanhos são em % da arte, então trocou a arte, ajuste-os. As folhas `public/life/*.webp` têm 4×2 casas quadradas, com os pés na base da casa. De noite ou com chuva, a praia esvazia.

### Barra de rolagem

`Atmosphere/ScrollString.tsx` substitui a barra do navegador por uma corda de violino, com um traste por tela. Solta entre duas telas, ela leva à mais próxima (`nearestStop`, em `lib/panel-stops.ts`).

### Horários

Ficam em `scene-time.ts`: o pôr do sol entra das 16h15 às 17h (`sunsetAmount`) e a noite, das 17h45 às 18h45 (`nightAmount`). O quarto não tem arte de fim de tarde: muda só a paisagem. Para conferir qualquer hora, abra `/watch/pt?hora=2.5` (2h30 da madrugada).

### Clima

A chuva só aparece quando chove de verdade em Salvador. `src/services/weather.ts` pergunta à rádio (`/weather`), para os dois sites mostrarem o mesmo céu, e usa a Open-Meteo (sem chave) se ela não responder; a página aberta confere em `/api/weather` a cada 2 minutos e ao voltar para a aba. Se a consulta falhar, o céu fica limpo. O clima muda a paisagem, o som, o relógio digital da janela (`DeskClock.tsx`) e a rua do contato.

Para conferir, abra `/watch/pt?clima=chuva` ou `?clima=limpo`; combina com a hora: `?hora=23&clima=chuva`.

### Gato

`cat-moods.ts` tem as folhas de quadros (`CAT_SHEETS`), os estados (`CAT_MOODS`) e o que cada clique provoca (`catReaction`). Uma folha é uma imagem com quadros do mesmo tamanho, lado a lado e com as patas na mesma linha. A posição no parapeito é `CAT`, no `scene.config.ts`.

### Cena final

A rua do contato fica em `Landing/_components/landing-cta-section.tsx`, com `rua-dia.jpg` de dia e `rua-noite-limpa.jpg` de noite (e as versões `-celular`). As duas têm o mesmo enquadramento e se misturam ao amanhecer e ao anoitecer. De noite com chuva entram `rua.jpg` e `rua-celular.jpg`; de dia com chuva, a mesma arte perde a cor. As duas opções levam ao formulário de `/contact`, já no tipo certo. O texto fica do lado escuro da arte. Nuvens, lua, luz da janela e violonista ficam em `street.css`, em % da arte. A máscara da rua marca só a água: folhas marcadas entortavam as paredes.

### Abertura

`SceneIntro.tsx` mantém a cortina fechada até os músicos estarem prontos. As quatro cordas mostram o que falta: página, arte do quarto, paisagem e gato (`use-overture.ts`). Com tudo carregado, as cordas vibram, a cortina se recolhe, o disco voa até o rádio e o nome pousa no título.

Os tempos ficam no topo do arquivo: `FIRST` (primeira vez: no mínimo 3,6 s fechada e 1,5 s em "Tudo pronto"), `AGAIN` (página recarregada na mesma visita) e `MAX_MS` (6 s, para conexão muito lenta: o que faltar aparece borrado e ganha nitidez ao chegar). Regras a manter:

- ela só espera o que aparece quando abre. Enfeite novo carrega depois, com `useSettled` (`hooks/use-settled.ts`), como as outras poses do gato e a gente na praia;
- é uma cortina sobre o conteúdo, nunca no lugar dele: buscadores precisam do texto no HTML;
- termina com um clique ou Esc, e não se repete ao voltar de outra página do site;
- a música só baixa depois da cena pronta (são quase 2 MB). No celular, só quando a pessoa liga o som; falha ou economia de dados não seguram a cortina;
- não aparece para quem pede menos movimento.

### Rodapé

`components/Visitor/Footer/` aparece em todas as páginas. Cada janela da fachada é um dia no GitHub, das semanas mais recentes que cabem na tela. Os textos vêm do contexto `footer` do backend, e `FOOTER_FALLBACK` cobre a falta dele. O gato na cama é `sleepy-cat.tsx`, com os quadros em `public/life/gato-cama.webp`.

### Fitas e botão de som

Os textos abaixo do nome ficam em fitas do Bonfim: `<Ribbon color="rosa | amarela | azul">`. As cores estão em `.ribbon`, no `hero.module.css`. O botão de som é o ícone de disco em `SoundButton.tsx`.

## Páginas internas

Cada página é um lugar. O visual delas fica em `Visitor/Page/pages.css`, e a rolagem é a mesma da landing: uma tela por gesto. A abertura (`PageHero`) mostra a imagem em tela cheia e só depois escurece para o texto. Cada projeto e cada serviço tem a própria tela. Lista mais alta que a tela (linha do tempo, habilidades, vídeos) marca os itens com `data-step`, e a rolagem para no primeiro item que ainda não apareceu inteiro (`lib/panel-stops.ts`); sem essa marca, a rolagem dentro do painel é livre, como nos recados. **Experiência** mostra só trabalhos e projetos: estudos e certificações ficam em **Formação**.

| Página | Lugar | Arquivo principal |
|---|---|---|
| Projetos | Cinema; cada projeto é uma película | `Projects/Projects.tsx` |
| Habilidades | Violino; cada habilidade é uma corda que vibra e toca | `Skills/Skills.tsx` |
| Serviços | Ateliê; cada serviço tem uma pincelada, prazo e valores | `OwnerServices/Services.tsx` |
| Formação | Igreja na ladeira; estudos por ano e medalhas | `Formations/Formations.tsx` |
| Vídeos | TV do quarto; a fita escolhida toca nela | `Videos/_components/video-shelf.tsx` |

- Abertura com pintura ou foto: `PageHero` (`place`, `cue`, título e descrição); com `closing`, a mesma tela encerra a página. O lugar é uma entrada em `Page/places.ts`: arte, parte que fica à vista, máscara do que balança e o que se toca (cordas, luminária). `PlaceScene.tsx` cuida do movimento, da poeira na luz e dos sons.
- **Projetos** abre com o projeto atualizado por último na tela do cinema (`Projects/_components/latest-film.tsx`), escolhido como na landing (`services/landingExtra.ts`).
- Os rótulos vêm do contexto `pages` do backend; `PAGES_FALLBACK` cobre a falta dele. `getPageTexts` traz esses e os da landing.
- A ficha do projeto (`project-modal-view.tsx`) é a mesma na landing e na página de projetos.

## Desempenho

- **Imagem da área pública:** use `Visitor/Photo.tsx`, nunca `next/image` direto. As pinturas de `public/` aparecem borradas enquanto carregam; o que vem de fora ganha um brilho no lugar. Trocou ou criou uma arte? Rode `node scripts/blur-previews.mjs`.
- **Fontes:** as da área pública ficam em `visitor-fonts.ts` e as do painel em `owner-fonts.ts`. O Next pré-carrega todas as do arquivo importado, então não as junte.

- **Shaders:** compile por `lib/shader-program.ts`. Consultar o resultado logo depois de compilar congela a página até a placa de vídeo terminar (passou de 2 s na cortina).
- **Fora da vista:** `Panel` e o rodapé nascem com `data-away`, que pausa as animações e segura as figuras do CSS; `hooks/use-away.ts` tira o atributo quando a tela se aproxima. Figura decorativa nova em `background-image` entra na regra `[data-away]` do `globals.css`.
- **Bibliotecas pesadas** que só aparecem depois (calendário do GitHub) entram com `next/dynamic`, no gesto ou na aproximação. Não importe `lib/validations/` em componente público: traz o zod inteiro.
- **Landing montada a cada visita, demais páginas guardadas:** a landing precisa da luz da hora; as outras usam `lib/on-first-visit.ts`.

## Buscadores

- Título e descrição de cada página, nos 8 idiomas: `lib/seo-texts.ts`. Página pública nova entra em `SITE_PAGES`, e com isso no `sitemap.xml` e nos links entre idiomas.
- Na página, use `export const generateMetadata = pageMetadata("…")` e `StructuredData`, de `lib/seo-utils.ts`.
- `robots.ts`, `sitemap.ts` e `manifest.ts` ficam em `src/app/`. A imagem de compartilhamento é `public/og-image.jpg` (1200×630).

## Aparência

As cores, os botões e os cursores da área pública ficam em `src/app/globals.css`, sob `.visitor`. O admin não é afetado.

| Uso | Classe |
|---|---|
| Ação principal, uma por tela | `btn btn-primary` |
| Ação secundária | `btn btn-outline` ou `btn btn-quiet` |
| Botão só com ícone | `btn btn-icon` |
| Link no texto ou no fim da seção | `link-line` |
| Cartão com luz que segue o cursor | `lit` |

- Título de seção: `Landing/_components/section-heading.tsx`.
- Fontes: `visitorClasses`, em `src/components/shared-head.tsx` (Bodoni Moda nos títulos, Libre Franklin no texto).
- Rolagem suave, luz do cursor e estrela do clique: `components/Visitor/Atmosphere/Atmosphere.tsx`. Ficam desligadas para quem pede menos movimento.
- Cursores: `public/cursor/`.
- Dica junto ao cursor: atributo `data-tip` no elemento, com o texto já traduzido (`Atmosphere/cursor-tip.ts`).
- O menu some ao descer a página e volta ao subir (`Header/_components/hiding-header.tsx`). Abaixo de 1024 px ele é uma pílula de vidro que cresce e vira o menu (`mobileNav.tsx`).
- O gato é o **Olavo**, do Wallace: folhas de quadros em `public/hero/gato-*.webp` e `public/life/gato-cama.webp`, e retrato em `public/life/olavo.webp`. Folha nova mantém a ordem dos quadros de `Hero/cat-moods.ts`.

## Vídeos

A página é a TV do quarto e uma estante de fitas (`Videos/_components/tape-case.tsx`, estilos `.tape-*` em `Page/pages.css`). Tocar em uma fita a põe na TV.

- **Datas:** cada ano é um vão da estante, com as fitas da mais nova para a mais antiga (`tape-years.ts`, no horário de Salvador). Ano novo aparece sozinho.
- **Tamanho:** são duas fileiras; em tela deitada e baixa, uma. Quando a estante não cabe, ela corre para o lado e surgem as abas de ano.
- **Controles do vídeo:** a caixa de texto (`.scene-text`) passa por cima da pintura e por isso não recebe toque, só os filhos dela. Não ponha nada clicável por cima de `.tube`: trava a pausa e a tela cheia. Pausar e tela cheia existem também fora do vídeo (`TelevisionRemote`); se o navegador recusa a tela cheia (iPhone, páginas embutidas), o vídeo ocupa a janela com um popover, sem recarregar.
- **Botões da TV** (`.tv-knob`, em `scenes.css`): têm medidas próprias para a arte em pé e a deitada. Trocou a arte, meça de novo.

## Design system

Cores, fontes, vidro, componentes e efeitos: [design-system.md](design-system.md). A versão viva fica em `/watch/<idioma>/design-system` (`Visitor/DesignSystem/`); mudou um token, atualize os dois.
