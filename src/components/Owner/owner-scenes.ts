type Painting = { file: string; portrait: string; position: string; portraitPosition: string };

/** Pintura só em paisagem: `portraitPosition` diz o que continua à vista em pé. */
const landscape = (name: string, portraitPosition: string): Painting => ({
  file: `/owner/${name}.jpg`,
  portrait: `/owner/${name}.jpg`,
  position: "50% 45%",
  portraitPosition,
});

const estudio = (time: "dia" | "noite"): Painting => ({
  file: `/owner/estudio-${time}.jpg`,
  portrait: `/owner/estudio-${time}-celular.jpg`,
  position: "50% 45%",
  portraitPosition: "50% 50%",
});

/** A escrivaninha das cartas. */
const correio = landscape("correio", "42% 50%");
/** A luneta e o farol na janela. */
const farol = landscape("farol", "90% 50%");

export const ownerScenes = {
  estudio: { routes: [], day: estudio("dia"), night: estudio("noite") },
  correio: { routes: ["/owner/leads", "/owner/reviews"], day: correio, night: correio },
  farol: { routes: ["/owner/operations"], day: farol, night: farol },
} satisfies Record<string, { routes: string[]; day: Painting; night: Painting }>;
