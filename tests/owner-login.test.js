import { afterAll, expect, mock, spyOn, test } from "bun:test";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { cookieUtils } from "../src/lib/cookies";

// Outro teste troca @/lib/axios no processo inteiro: aqui vale o módulo real.
const axiosModule = await import("../src/lib/axios.ts?real");
mock.module("@/lib/axios", () => ({ ...axiosModule }));
const { API, ownerId } = axiosModule;
const { OwnerProvider, useOwner } = await import("../src/contexts/OwnerContext");

const adapter = API.defaults.adapter;
const serverToken = spyOn(cookieUtils, "getServerAuthToken").mockImplementation(async () => "token-novo");

afterAll(() => {
  API.defaults.adapter = adapter;
  serverToken.mockRestore();
});

test("entrar pede o perfil completo, sem segurar quem chamou", async () => {
  const requested = Promise.withResolvers();
  API.defaults.adapter = (config) => {
    requested.resolve([config.url, config.headers.get("Authorization")]);
    return new Promise(() => {});
  };
  let context;
  const Probe = () => {
    context = useOwner();
    return null;
  };
  renderToString(createElement(AppRouterContext.Provider, { value: {} }, createElement(OwnerProvider, null, createElement(Probe))));

  expect(context.login("token-novo")).toBeUndefined();

  expect(await requested.promise).toEqual([`/owner/${ownerId}?language=pt`, "Bearer token-novo"]);
}, 1000);
