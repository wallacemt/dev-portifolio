import type { NextConfig } from "next";
import { version } from "./package.json";

const nextConfig: NextConfig = {
  // O canto de baixo é do tocador (Visitor/Radio).
  devIndicators: { position: "top-left" },
  async headers() {
    const csp = (frameSrc: string) => [{ key: "Content-Security-Policy", value: `frame-src ${frameSrc}; frame-ancestors 'none'` }];
    return [
      { source: "/:path*", headers: csp("'self' https://www.youtube.com https://open.spotify.com https://challenges.cloudflare.com") },
      // O admin mostra o app publicado de cada projeto em um iframe com sandbox. A última regra que casa vence.
      { source: "/owner/:path*", headers: csp("'self' https:") },
    ];
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    API_URL: process.env.API_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
    NEXT_PUBLIC_UMAMI_SCRIPT_URL: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2560],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.ytimg.com",
        pathname: "/**",
      },
    ],
    dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
