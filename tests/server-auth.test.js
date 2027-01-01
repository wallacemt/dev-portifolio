import { afterAll, expect, mock, spyOn, test } from "bun:test";
import { cookieUtils } from "../src/lib/cookies";

// Outro teste troca @/lib/axios no processo inteiro: aqui vale o módulo real.
const axiosModule = await import("../src/lib/axios.ts?real");
mock.module("@/lib/axios", () => ({ ...axiosModule }));
const { API } = axiosModule;
const { analyticsRealTime, analyticsSummary } = await import("../src/services/analytics");

const adapter = API.defaults.adapter;
const serverToken = spyOn(cookieUtils, "getServerAuthToken");

afterAll(() => {
  API.defaults.adapter = adapter;
  serverToken.mockRestore();
});

test("no servidor, leituras simultâneas não trocam de token", async () => {
  expect(typeof window).toBe("undefined");
  const tokens = ["token-a", "token-b"];
  serverToken.mockImplementation(async () => tokens.shift());
  const sent = {};
  API.defaults.adapter = async (config) => {
    sent[config.url] = config.headers.get("Authorization");
    return { data: {}, status: 200, statusText: "OK", headers: {}, config };
  };

  await Promise.all([analyticsSummary(), analyticsRealTime()]);

  expect(sent).toEqual({
    "/analytics/private/summary": "Bearer token-a",
    "/analytics/private/realtime": "Bearer token-b",
  });
  expect(API.defaults.headers.common.Authorization).toBeUndefined();
});
