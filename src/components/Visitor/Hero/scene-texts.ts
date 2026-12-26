import type { ObjectId } from "./scene.config";

export interface SceneTexts extends Record<ObjectId | "cat", string> {
  /** Contém o marcador {project}. */
  computerOpen: string;
  easelAll: string;
  soundOn: string;
  soundOff: string;
  hint: string;
  alt: string;
  loading: string;
  ready: string;
  clear: string;
  raining: string;
  clock: string;
  live: string;
  tuning: string;
  offAir: string;
  liveHint: string;
  /** Contém o marcador {count}. */
  listening: string;
  closePlayer: string;
  showPlayer: string;
  playerOptions: string;
  volume: string;
  movePlayer: string;
  playMusic: string;
  pauseMusic: string;
  playedTracks: string;
  openFull: string;
  /** Abre o rádio em tela cheia. */
  radioView: string;
  radioClose: string;
  retune: string;
  window: string;
  windowHint: string;
  closeWindow: string;
  fullscreen: string;
  zoomIn: string;
  zoomOut: string;
}

export interface HeroTexts {
  availability: Record<"available" | "limited" | "unavailable" | "from", string>;
  openTo: Record<"freelance" | "job", string>;
  responseTime: string;
  cta: string;
  scene?: SceneTexts;
}

/** Só aparece se o frontend subir antes do backend que traz `hero.scene`. */
export const SCENE_FALLBACK: SceneTexts = {
  computerOpen: "Computador: abrir {project}",
  easelAll: "Meus desenhos: Ver no Instagram",
  soundOn: "Ligar som",
  soundOff: "Desligar som",
  hint: "Toque no rádio",
  alt: "Quarto em Salvador com janela para o mar, violino, rádio, computador e cavalete",
  radio: "Rádio: chegar perto e ouvir",
  stand: "Partitura: escrever uma nota",
  violin: "Violino: tocar uma corda",
  lamp: "Abajur: acender ou apagar",
  computer: "Computador: ver projetos",
  controller: "Controle: apertar um botão",
  easel: "Cavalete: ver outro desenho meu",
  cat: "Fazer carinho no gato Olavo",
  loading: "Afinando",
  ready: "Tudo pronto",
  clear: "céu limpo",
  raining: "chovendo agora",
  clock: "Hora e tempo agora em Salvador. Dados: Open-Meteo",
  live: "Ao vivo",
  tuning: "Sintonizando",
  offAir: "Rádio fora do ar",
  liveHint: "Ao vivo em Salvador: todo mundo ouve a mesma música",
  listening: "Ouvindo agora: {count}",
  closePlayer: "Esconder o tocador",
  showPlayer: "Mostrar o tocador",
  playerOptions: "Volume e músicas",
  volume: "Volume do site",
  movePlayer: "Arraste para mover",
  playMusic: "Tocar",
  pauseMusic: "Pausar",
  playedTracks: "Já tocaram",
  openFull: "Ouvir inteira no YouTube Music",
  radioView: "Ver o rádio de perto",
  radioClose: "Afastar do rádio",
  retune: "Sintonizar de novo",
  window: "Janela: chegar perto e olhar para fora",
  windowHint: "Arraste para olhar em volta",
  closeWindow: "Voltar para o quarto",
  fullscreen: "Tela cheia",
  zoomIn: "Chegar mais perto",
  zoomOut: "Ver mais do mar",
};
