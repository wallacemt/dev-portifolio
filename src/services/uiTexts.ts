import { API } from "@/lib/axios";

export interface LandingTexts {
  projectsTitle: string;
  projectsDescription: string;
  skillsTitle: string;
  skillsDescription: string;
  latestVideoTitle: string;
  latestVideoDescription: string;
  viewAll: string;
  retry: string;
  projectsError: string;
  skillsError: string;
  statsError: string;
  videoError: string;
  sectionError: string;
  projectSingular: string;
  projectPlural: string;
  updatedAt: string;
  addedAt: string;
  updated: string;
  watch: string;
  nextFrame: string;
  journeyTitle: string;
  journeyDescription: string;
  /** Contém o marcador {date}. */
  validUntil: string;
  verify: string;
  openToLabel: string;
  basedInLabel: string;
  basedIn: string;
  replyLabel: string;
  photosPause: string;
  photosPlay: string;
  tvOn: string;
  tvOff: string;
  tvChannel: string;
  petCat: string;
  ctaPitch: string;
  roomLight: string;
  streetPlayer: string;
}

export interface FooterTexts {
  windows: string;
  /** Contém o marcador {{count}}, da biblioteca do calendário. */
  contributions: string;
  calendarError: string;
  pages: string;
  contact: string;
  location: string;
  privacy: string;
  goodnight: string;
  backToTop: string;
}

/** Só aparece se o frontend subir antes do backend que traz estas chaves. */
export const LANDING_FALLBACK = {
  watch: "Assistir aqui",
  nextFrame: "Próxima imagem",
  aboutTitle: "Metade código, metade música",
  aboutLead: "O violino me ensinou que vinte minutos todo dia vencem cinco horas no domingo. Eu escrevo código do mesmo jeito: em partes pequenas, com constância, até a entrega sair redonda.",
  pluckString: "Tocar a corda",
  photo: "Foto",
  portraitViolin: "Em um close em preto e branco, um violino cobre metade do rosto de {name}, que olha para a câmera.",
  portraitShadow: "{name} sentado de perfil, com a sombra projetada na parede pela luz da janela.",
  portraitRoom: "{name} no sofá do quarto, entre discos de vinil e uma vitrola.",
  journeyTitle: "Trajetória",
  journeyDescription: "Cada nota é uma etapa e soa pelo tempo que durou. Toque para ver os detalhes.",
  validUntil: "válida até {date}",
  verify: "Verificar credencial",
  openToLabel: "Aberto a",
  basedInLabel: "Onde estou",
  basedIn: "Salvador, Bahia, Brasil",
  replyLabel: "Contato",
  tvOn: "Ligar a TV",
  tvOff: "Desligar a TV",
  tvChannel: "Trocar de canal",
  petCat: "Fazer carinho no gato",
  photosPause: "Parar as fotos",
  photosPlay: "Passar as fotos",
  portraitHeadphones: "{name} sentado em um banco, com fones de ouvido, diante de um fundo azul.",
  portraitRooftop: "{name} apoiado em uma mureta ao anoitecer, com as casas e as luzes do bairro ao fundo.",
  portraitHands: "Close da mão de {name} no braço do violino, com os dedos sobre as cordas.",
  portraitArmchair: "{name} em uma poltrona de couro, com a mão perto do rosto, diante de uma parede cor de terra.",
  portraitWindow: "Em preto e branco, {name} segura o violino enquanto a luz da janela risca a parede.",
  portraitCopper: "{name} sentado em um banco de madeira, de colete xadrez, sob uma luz cor de cobre.",
  ctaPitch: "Conte o que você quer construir, mesmo que ainda seja um rascunho. A primeira conversa é para entender a ideia e ver se faz sentido seguirmos juntos.",
  streetPlayer: "Pedir uma música ao violonista",
  roomLight: "Luz do quarto: acender ou apagar",
};
export const FOOTER_FALLBACK: FooterTexts = {
  windows: "Cada janela acesa é um dia com código no GitHub.",
  contributions: "{{count}} contribuições no último ano",
  calendarError: "Não foi possível carregar as contribuições do GitHub.",
  pages: "Páginas",
  contact: "Contato",
  location: "Salvador, Bahia, Brasil",
  privacy: "Este site usa Umami, sem cookies e sem dados pessoais identificáveis.",
  goodnight: "Fim do dia por aqui. Obrigado pela visita.",
  backToTop: "Voltar para a janela",
};
/** Rótulos das páginas internas. */
export const PAGES_FALLBACK = {
  searchProjects: "Buscar projeto",
  technology: "Tecnologia",
  allTechnologies: "Todas as tecnologias",
  clearFilters: "Limpar filtros",
  noProjects: "Nenhum projeto com esse filtro.",
  loadMore: "Ver mais projetos",
  loadError: "Não foi possível carregar agora.",
  deadline: "Prazo",
  investment: "Investimento",
  worksWith: "Combina com",
  watchOnYoutube: "Ver no YouTube",
  hours: "{hours} horas",
  stackFrontend: "Interface",
  stackBackend: "Servidor",
  stackMobile: "Celular",
  stackDesktop: "Desktop",
  stackDesign: "Design",
  stackDevops: "Infraestrutura",
  stackOther: "Outras ferramentas",
};
export type PagesTexts = typeof PAGES_FALLBACK;

export interface VideosTexts { title: string; description: string; error: string; empty: string; retry: string }

export async function getUiTexts<T>(context: "landing" | "videos" | "hero" | "footer" | "pages", language: string): Promise<T> {
  const { data } = await API.get<T>("/utilis/ui-texts", { params: { context, language } });
  return data;
}

/** Textos das páginas internas junto com os da landing, que elas também usam. */
export async function getPageTexts(language: string): Promise<LandingTexts & PagesTexts> {
  const [landing, pages] = await Promise.all([
    getUiTexts<LandingTexts>("landing", language),
    getUiTexts<PagesTexts>("pages", language).catch(() => PAGES_FALLBACK),
  ]);
  return { ...LANDING_FALLBACK, ...landing, ...PAGES_FALLBACK, ...pages };
}
