import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wallace Santana",
    short_name: "Wallace",
    description: "Projetos, serviços e trajetória de Wallace Santana, desenvolvedor Full Stack",
    start_url: "/",
    display: "standalone",
    background_color: "#2F0559",
    theme_color: "#2F0559",
    categories: ["portfolio", "business", "productivity"],
    lang: "pt-BR",
    dir: "ltr",
    icons: [
      { src: "/logo/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/logo/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/logo/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
