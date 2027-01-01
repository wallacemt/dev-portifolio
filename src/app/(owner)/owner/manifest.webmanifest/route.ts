import type { MetadataRoute } from "next";

export function GET() {
  const manifest: MetadataRoute.Manifest = {
    id: "/owner",
    start_url: "/owner",
    scope: "/owner",
    name: "Painel Wallace.Dev",
    short_name: "Painel",
    lang: "pt-BR",
    display: "standalone",
    background_color: "#141414",
    theme_color: "#141414",
    icons: [
      { src: "/owner/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/owner/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/owner/icone-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Contatos", url: "/owner/leads" },
      { name: "Projetos", url: "/owner/projects" },
      { name: "Central", url: "/owner/operations" },
    ],
  };

  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
