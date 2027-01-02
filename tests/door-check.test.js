import { afterAll, expect, mock, test } from "bun:test";

// Outro teste troca @/lib/axios no processo inteiro: aqui vale o módulo real.
const axiosModule = await import("../src/lib/axios.ts?real");
mock.module("@/lib/axios", () => ({ ...axiosModule }));
const { API } = axiosModule;
const { TURNSTILE_ACTIONS } = await import("../src/hooks/use-turnstile");
const { loginOwner } = await import("../src/services/authApi");
const { verifySecretWord } = await import("../src/services/ownerApi");

const adapter = API.defaults.adapter;
afterAll(() => {
  API.defaults.adapter = adapter;
});

test("as ações são as que a API confere", () => {
  expect(TURNSTILE_ACTIONS).toEqual({ lead: "lead", ownerSecret: "owner-secret", ownerLogin: "owner-login" });
});

test("cada etapa usa a própria ação", async () => {
  // As chaves de teste da Cloudflare não acusam ação trocada: só a produção recusaria.
  const read = (file) => Bun.file(new URL(`../src/components/Owner/Login/_components/${file}`, import.meta.url)).text();
  expect(await read("secret-word-verification.tsx")).toContain("useDoorCheck(TURNSTILE_ACTIONS.ownerSecret)");
  expect(await read("login-form.tsx")).toContain("useDoorCheck(TURNSTILE_ACTIONS.ownerLogin)");
});

test("o token vai no corpo, e sem ele o pedido é o de antes", async () => {
  const bodies = [];
  API.defaults.adapter = async (config) => {
    bodies.push(JSON.parse(config.data));
    return { data: {}, status: 200, statusText: "OK", headers: {}, config };
  };

  await verifySecretWord("palavra", "t1");
  await loginOwner("a@example.com", "senha-de-teste", "t2");
  await verifySecretWord("palavra");

  expect(bodies).toEqual([
    { secretWord: "palavra", turnstileToken: "t1" },
    { email: "a@example.com", password: "senha-de-teste", turnstileToken: "t2" },
    { secretWord: "palavra" },
  ]);
});
