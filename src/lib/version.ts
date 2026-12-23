/** Versão do package.json, gravada no build pelo next.config.ts. */
export const siteVersion = process.env.NEXT_PUBLIC_APP_VERSION;
export const siteReleaseUrl = `https://github.com/wallacemt/dev-portifolio/releases/tag/v${siteVersion}`;
