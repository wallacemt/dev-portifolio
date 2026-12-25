const SPOTIFY =
  /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(?:embed\/)?(playlist|album|track)\/([A-Za-z0-9]{22})(?:[/?].*)?$/;

/** Mesma regra do backend; aqui serve para a prévia e o erro imediato. Fora da validação para a landing não baixar o zod. */
export function spotifyEmbed(url: string): string | null {
  const [, type, id] = SPOTIFY.exec(url.trim()) ?? [];
  return type && id ? `https://open.spotify.com/embed/${type}/${id}` : null;
}
