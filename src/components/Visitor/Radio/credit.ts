/** A rádio toca trechos: a música inteira fica no YouTube Music. */
export const fullTrackUrl = ({ title, artist }: { title: string; artist: string }) =>
  `https://music.youtube.com/search?q=${encodeURIComponent(`${title} ${artist}`)}`;
