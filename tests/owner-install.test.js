import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { NextRequest } from "next/server";
import { GET } from "../src/app/(owner)/owner/manifest.webmanifest/route";
import publicManifest from "../src/app/manifest";
import { middleware } from "../src/middleware";

test("o painel tem identidade própria, ícones locais e atalhos dentro do escopo", async () => {
  const response = GET();
  expect(response.headers.get("Content-Type")).toBe("application/manifest+json");
  const manifest = await response.json();

  expect(manifest).toMatchObject({
    id: "/owner",
    start_url: "/owner",
    scope: "/owner",
    display: "standalone",
    shortcuts: [
      { name: "Contatos", url: "/owner/leads" },
      { name: "Projetos", url: "/owner/projects" },
      { name: "Central", url: "/owner/operations" },
    ],
  });
  expect(manifest.name).not.toBe(publicManifest().name);
  expect(publicManifest().start_url).toBe("/");
  expect(manifest.icons.some(({ purpose }) => purpose === "maskable")).toBe(true);
  for (const { src } of manifest.icons) expect(existsSync(`${import.meta.dir}/../public${src}`)).toBe(true);
});

test("o manifesto é público e o atalho privado guarda o destino no login", async () => {
  const origin = "https://example.test";
  for (const path of ["/owner/manifest.webmanifest", "/manifest.webmanifest", "/owner/icone-192.png", "/owner/estados/erro.webp"]) {
    const response = await middleware(new NextRequest(origin + path));
    expect(response.headers.get("x-middleware-next")).toBe("1");
  }

  const destination = "/owner/leads?tab=novos";
  const response = await middleware(new NextRequest(origin + destination));
  expect(response.status).toBe(307);
  const login = new URL(response.headers.get("location"));
  expect(login.pathname).toBe("/owner/auth");
  expect(login.searchParams.get("next")).toBe(destination);
});
