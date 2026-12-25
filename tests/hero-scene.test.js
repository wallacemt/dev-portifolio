import { test, expect } from "bun:test";
import { nightAmount, periodOf, pickSet, salvadorHour } from "../src/components/Visitor/Hero/scene-time";
import { OBJECTS, TRACK_SETS } from "../src/components/Visitor/Hero/scene.config";
import { CAT_MOODS, CAT_SHEETS, catMoodOf, catReaction } from "../src/components/Visitor/Hero/cat-moods";
import { parseWeather, CLEAR } from "../src/services/weather";
import { SCENE_FALLBACK } from "../src/components/Visitor/Hero/scene-texts";
import { nearestStop, nextStop } from "../src/lib/panel-stops";
import { existsSync } from "node:fs";
import { CINEMA, TELEVISION } from "../src/components/Visitor/Landing/painted-scenes";

test("a cena usa a hora de Salvador (UTC-3), inclusive à meia-noite", () => {
  expect(salvadorHour(new Date("2026-12-23T20:30:00Z"))).toBe(17.5);
  expect(salvadorHour(new Date("2026-12-23T03:00:00Z"))).toBe(0);
});

test("é noite de madrugada, dia à tarde e transição no fim da tarde", () => {
  expect(nightAmount(2)).toBe(1);
  expect(nightAmount(12)).toBe(0);
  expect(nightAmount(15)).toBe(0);
  expect(nightAmount(17.5)).toBeGreaterThan(0);
  expect(nightAmount(17.5)).toBeLessThan(1);
  expect(nightAmount(22)).toBe(1);
});

test("toda hora do dia tem faixa em todos os conjuntos e estado do gato", () => {
  for (let hour = 0; hour < 24; hour += 0.25) {
    expect(CAT_MOODS[catMoodOf(hour)]).toBeDefined();
    for (const set of TRACK_SETS) expect(set[periodOf(hour)].src).toStartWith("/audio/hero/");
  }
});

test("a próxima visita nunca repete o conjunto anterior", () => {
  for (const random of [0, 0.5, 0.999]) {
    expect(pickSet(3, 1, random)).not.toBe(1);
    expect(pickSet(2, 0, random)).toBe(1);
  }
  expect(pickSet(1, 0, 0.5)).toBe(0);
});

test("todo objeto da cena tem rótulo acessível", () => {
  for (const { id } of OBJECTS) expect(SCENE_FALLBACK[id]).toBeTruthy();
});

test("todo estado do gato usa quadros que existem e leva a um estado válido", () => {
  for (const [mood, { sheet, steps, next }] of Object.entries(CAT_MOODS)) {
    for (const [frame, ms] of steps) {
      expect(frame).toBeLessThan(CAT_SHEETS[sheet].frames);
      expect(ms).toBeGreaterThan(0);
    }
    if (next && next !== "rest") expect(CAT_MOODS[next]).toBeDefined();
    expect(CAT_MOODS[catReaction(mood)]).toBeDefined();
  }
});

test("o gato que dorme espia no primeiro toque e levanta no segundo", () => {
  expect(catReaction("dorme")).toBe("espia");
  expect(catReaction("espia")).toBe("acorda");
  expect(catReaction("atento")).toBe("carinho");
  expect(catReaction("carinho")).toBe("mia");
});

test("só chove na cena com chuva confirmada; resposta inválida é céu limpo", () => {
  const at = (current) => parseWeather({ current }).raining;
  expect(at({ precipitation: 0, weather_code: 0 })).toBe(false);
  expect(at({ precipitation: 0, weather_code: 3 })).toBe(false);
  expect(at({ precipitation: 0.4, weather_code: 3 })).toBe(true);
  expect(at({ precipitation: 0, weather_code: 61 })).toBe(true);
  expect(at({ precipitation: 0, weather_code: 95 })).toBe(true);
  expect(parseWeather(null)).toEqual(CLEAR);
  expect(parseWeather({ error: true })).toEqual(CLEAR);
});

test("cada gesto leva a uma tela; painel mais alto que a tela rola livre até o fim", () => {
  const panels = [{ top: 0, height: 900 }, { top: 900, height: 900 }, { top: 1800, height: 1400 }, { top: 3200, height: 900 }];
  const go = (scroll, direction) => nextStop(panels, scroll, direction, 900, 3500);
  expect(go(0, 1)).toBe(900);
  expect(go(900, -1)).toBe(0);
  expect(go(400, 1)).toBe(900);
  expect(go(1800, 1)).toBeNull();
  expect(go(2300, 1)).toBe(3200);
  expect(go(2300, -1)).toBeNull();
  expect(go(3200, -1)).toBe(2300);
  expect(go(3200, 1)).toBe(3500);
  expect(go(3500, 1)).toBeNull();
  expect(go(0, -1)).toBeNull();
});

test("toda pintura com tela existe e a tela, perto de 16:9, cabe na arte", () => {
  for (const art of [CINEMA.wide, CINEMA.tall, TELEVISION.wide, TELEVISION.tall]) {
    const { x, y, w, h } = art.screen;
    expect(existsSync(`public${art.src}`)).toBe(true);
    expect(x > 0 && y > 0 && x + w < art.width && y + h < art.height).toBe(true);
    expect(Math.abs(w / h - 16 / 9)).toBeLessThan(0.2);
  }
});

test("soltar a barra leva à tela mais próxima", () => {
  const tops = [0, 900, 1800, 3000];
  expect(nearestStop(tops, 1000, 900, 3400)).toBe(900);
  expect(nearestStop(tops, 1500, 900, 3400)).toBe(1800);
  expect(nearestStop(tops, 3390, 900, 3400)).toBe(3400);
  expect(nearestStop(tops, 902, 900, 3400)).toBeNull();
  expect(nearestStop([0, 2400], 1200, 900, 3400)).toBeNull();
  expect(nearestStop([], 500, 900, 3400)).toBeNull();
});

test("lista mais alta que a tela para de item em item, sem pular nenhum", () => {
  const view = 800;
  const steps = [100, 500, 900, 1300, 2600].map((top, i) => ({ top: 1000 + top, height: i === 3 ? 1250 : 350 }));
  const panels = [{ top: 0, height: 800 }, { top: 1000, height: 3000, steps }, { top: 4000, height: 800 }];
  const stops = [1000];
  for (let at = 1000; at < 4000; ) {
    at = nextStop(panels, at, 1, view, 9000);
    expect(at - stops.at(-1)).toBeLessThanOrEqual(view);
    stops.push(at);
  }
  // Todo pedaço da lista aparece em alguma parada, abaixo do menu.
  for (const { top, height } of steps) for (let y = top + 1; y < top + height; y += 50) expect(stops.some((at) => y >= at + 80 && y <= at + view)).toBe(true);
  // E a volta passa pelos mesmos lugares.
  expect(nextStop(panels, stops.at(-1), -1, view, 9000)).toBe(stops.at(-2));
});
