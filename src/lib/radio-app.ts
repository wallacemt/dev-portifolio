/** A rádio tem endereço próprio (`radio.wallacedev.com.br`), que o celular instala como um app à parte do portfólio. */
export const isRadioHost = (host: string | null | undefined) => Boolean(host?.startsWith("radio."));

/** No endereço da rádio, o manifesto e os ícones são os dela; a página é a mesma. */
export const RADIO_APP_FILES: Record<string, string> = {
  "/manifest.webmanifest": "/radio/app/manifest.webmanifest",
  "/favicon.ico": "/radio/app/icon-32.png",
  "/logo/icon-32.png": "/radio/app/icon-32.png",
  "/logo/icon-192.png": "/radio/app/icon-192.png",
  "/logo/apple-touch-icon.png": "/radio/app/apple-touch-icon.png",
};
