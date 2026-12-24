/** Embaralha todas as faixas para a próxima rodada; a que acabou de tocar nunca abre a fila. */
export function nextTracks<T>(tracks: T[], last: T | null, random = Math.random): T[] {
  const queue = tracks.filter((track) => track !== last);
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  return last && tracks.includes(last) ? [...queue, last] : queue;
}

/** Faixas já tocadas, da mais recente para a mais antiga, sem repetir. */
export const remember = <T>(played: T[], track: T): T[] => [track, ...played.filter((item) => item !== track)];

/** Os arquivos do site são trechos: a música inteira fica no YouTube Music. */
export const fullTrackUrl = ({ title, artist }: { title: string; artist: string }) =>
  `https://music.youtube.com/search?q=${encodeURIComponent(`${title} ${artist}`)}`;
