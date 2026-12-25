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
      {
        src: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/icon-192_he5jz2.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/icon-512_wnbbem.png", 
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/apple-touch-icon_z7bs1v.png", 
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
