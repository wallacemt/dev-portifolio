import { publicGet } from "@/lib/public-api";
import { CONTACT_FALLBACK, type ContactTexts } from "./contact-texts";
import type { ExperienceTexts } from "./timeline";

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
  tvPause: string;
  tvResume: string;
  tvFullscreen: string;
  tvExitFullscreen: string;
  tvOff: string;
  tvChannel: string;
  petCat: string;
  ctaPitch: string;
  roomLight: string;
  streetPlayer: string;
  ctaTitle: string;
  ctaProject: string;
  ctaProjectHint: string;
  ctaHire: string;
  ctaHireHint: string;
}

export interface TributeTexts {
  open: string;
  title: string;
  text: string[];
  signature: string;
  close: string;
  portrait: string;
}
export interface FooterTexts {
  tribute: TributeTexts;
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
  tvPause: "Pausar",
  tvResume: "Continuar",
  tvFullscreen: "Tela cheia",
  tvExitFullscreen: "Sair da tela cheia",
  tvOff: "Desligar a TV",
  tvChannel: "Trocar de canal",
  petCat: "Fazer carinho no gato Olavo",
  photosPause: "Parar as fotos",
  photosPlay: "Passar as fotos",
  portraitHeadphones: "{name} sentado em um banco, com fones de ouvido, diante de um fundo azul.",
  portraitRooftop: "{name} apoiado em uma mureta ao anoitecer, com as casas e as luzes do bairro ao fundo.",
  portraitHands: "Close da mão de {name} no braço do violino, com os dedos sobre as cordas.",
  portraitArmchair: "{name} em uma poltrona de couro, com a mão perto do rosto, diante de uma parede cor de terra.",
  portraitWindow: "Em preto e branco, {name} segura o violino enquanto a luz da janela risca a parede.",
  portraitCopper: "{name} sentado em um banco de madeira, de colete xadrez, sob uma luz cor de cobre.",
  ctaPitch: "Pode ser só um rascunho. Você me conta o que precisa, eu digo o que dá para fazer, em quanto tempo e por quanto. Se eu não for a pessoa certa, digo isso também.",
  ctaTitle: "Tem uma ideia na gaveta? Vamos tirar ela de lá.",
  ctaProject: "Quero um projeto",
  ctaProjectHint: "Site, sistema, aplicativo ou integração",
  ctaHire: "Quero você no meu time",
  ctaHireHint: "Vaga ou contrato, com o link se tiver",
  streetPlayer: "Pedir uma música ao violonista",
  roomLight: "Luz do quarto: acender ou apagar",
};
export const FOOTER_FALLBACK: FooterTexts = {
  tribute: {
    open: "Abrir a carta do Olavo",
    title: "Para o Olavo",
    text: [
      "Esta é uma singela homenagem ao gato que eu tive e que, infelizmente, não está mais aqui.",
      "Foi por ele que este site ganhou um gato: na janela do quarto, na caminha aqui do rodapé e até no logo. Quem passa ainda pode fazer um carinho nele.",
      "Agora ele está sempre presente nesta página, para o mundo inteiro ver.",
      "Obrigado por me fazer companhia em todos os momentos. Você foi um amigo de verdade.",
    ],
    signature: "Com saudade, Wallace",
    close: "Guardar a carta",
    portrait: "Retrato do Olavo, gato branco e tigrado, sentado no parapeito da janela com o pôr do sol de Salvador ao fundo",
  },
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
/** Só o que a rota da linha do tempo ainda não traz em um backend antigo. */
export const EXPERIENCE_FALLBACK = {
  title: "Experiência",
  description: "Onde trabalhei, o que construí e o que estudei no caminho, do mais recente ao começo.",
  callTitle: "Seu time pode ser a próxima linha daqui.",
  callButton: "Falar sobre uma vaga",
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
  request: "Solicitar este serviço",
  relatedWork: "Projetos nessa linha",
  wantSimilar: "Quero algo assim",
  nextProject: "Próximo projeto",
  previousProject: "Projeto anterior",
  close: "Fechar",
  previousImage: "Imagem anterior",
  nextImage: "Próxima imagem",
  seeProjects: "Ver esses projetos",
  playHint: "Arraste e jogue as habilidades. Clique em uma para ver onde ela já foi usada.",
  usedIn: "Usada em",
  notUsed: "Ainda sem projeto publicado com ela.",
  all: "Todas",
  type_technologist: "Tecnólogo",
  type_technical: "Curso técnico",
  type_bootcamp: "Bootcamp",
  type_course: "Curso",
  type_certificate: "Certificado",
  type_posGraduation: "Pós-graduação",
  type_other: "Formação",
};
export type PagesTexts = typeof PAGES_FALLBACK;

/** Textos do formulário de contato, no idioma da página. */
export const getContactTexts = async (language: string): Promise<ContactTexts> => ({
  ...CONTACT_FALLBACK,
  ...(await getUiTexts<ContactTexts>("contact", language).catch(() => null)),
});

export const getExperienceTexts = async (language: string): Promise<ExperienceTexts> => ({
  ...EXPERIENCE_FALLBACK,
  ...(await getUiTexts<ExperienceTexts>("experience", language).catch(() => null) as ExperienceTexts),
});

export interface VideosTexts { title: string; description: string; error: string; empty: string; retry: string; shelf: string; onAir: string }

/** Só aparece se o frontend subir antes do backend que traz estes textos. */
export const VIDEOS_FALLBACK = { shelf: "Escolha uma fita", onAir: "Na TV" };

export async function getUiTexts<T>(context: "landing" | "videos" | "hero" | "footer" | "pages" | "contact" | "experience", language: string): Promise<T> {
  return publicGet<T>("/utilis/ui-texts", { context, language });
}

/** Textos das páginas internas junto com os da landing, que elas também usam. */
export async function getPageTexts(language: string): Promise<LandingTexts & PagesTexts> {
  const [landing, pages] = await Promise.all([
    getUiTexts<LandingTexts>("landing", language),
    getUiTexts<PagesTexts>("pages", language).catch(() => PAGES_FALLBACK),
  ]);
  return { ...LANDING_FALLBACK, ...landing, ...PAGES_FALLBACK, ...pages };
}
