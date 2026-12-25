import type { InterestCategory } from "@/types/interest";

/** Quadro pintado de cada interesse. Título novo sem quadro usa o objeto da categoria. */
const ART: Record<string, string> = {
  "o iluminado": "o-iluminado",
  "doutor sono": "doutor-sono",
  "it: a coisa": "it",
  "2041": "2041",
  "o problema dos 3 corpos": "tres-corpos",
  "devorador de estrelas": "devorador-de-estrelas",
  "noites brancas": "noites-brancas",
  duna: "duna",
  "the last of us": "the-last-of-us",
  "god of war": "god-of-war",
  "spider-man": "spider-man",
  "the legend of zelda": "zelda",
  "the callisto protocol": "callisto",
  "concerto para violino no 4": "mozart",
  "playlist de musica classica para programar": "programar",
  jazz: "jazz",
  rock: "rock",
  "rap e trap": "rap",
  "bossa nova e mpb": "bossa-nova",
  "one piece": "one-piece",
  "black clover": "black-clover",
  "blue giant": "blue-giant",
  "ao no orchestra": "ao-no-orchestra",
  berserk: "berserk",
  "jujutsu kaisen": "jujutsu-kaisen",
  "chainsaw man": "chainsaw-man",
  "sakamoto days": "sakamoto-days",
  "solo leveling": "solo-leveling",
  "kimetsu no yaiba": "kimetsu-no-yaiba",
  "kill bill": "kill-bill",
  "pulp fiction": "pulp-fiction",
  "django livre": "django",
  scarface: "scarface",
  "o poderoso chefao": "poderoso-chefao",
  "la casa de papel": "la-casa-de-papel",
  lupin: "lupin",
  vikings: "vikings",
  spartacus: "spartacus",
  "rick e morty": "rick-e-morty",
  natacao: "natacao",
  "comida japonesa": "comida-japonesa",
  toquio: "toquio",
};

/** "Música" e "musica" são o mesmo título; "nº" vira "no". */
const plain = (title: string) => title.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function artOf(title: string): string | null {
  const name = ART[plain(title)];
  return name ? `/interests/quadros/${name}.webp` : null;
}

export const CATEGORY_OBJECT: Record<InterestCategory, string> = {
  music: "/interests/violino.png",
  book: "/interests/livros.png",
  game: "/interests/controle.png",
  anime: "/interests/pinceis.png",
  film: "/interests/projetor.png",
  series: "/interests/televisao.png",
  other: "/interests/pinceis.png",
};
export const CATEGORY_ORDER: InterestCategory[] = ["music", "book", "anime", "game", "film", "series", "other"];
