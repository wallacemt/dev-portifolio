import { test, expect } from "bun:test";
import { farthest, offsetOf, steer, viewSize, wander } from "../src/components/Visitor/Hero/look-around";

test("olhar em volta nunca mostra a borda da pintura", () => {
  for (const [w, h] of [[1440, 900], [375, 812], [2560, 1080]]) {
    const size = viewSize(w, h);
    for (const aim of [steer({ x: 0, y: 0, zoom: 1 }, { x: 5, y: -5 }), steer({ x: 0, y: 0, zoom: 1 }, { x: -5, y: 5, zoom: 9 }), wander(123)]) {
      const at = offsetOf(aim, size, w, h);
      expect((size.w * aim.zoom) / 2 - Math.abs(at.x)).toBeGreaterThanOrEqual(w / 2 - 0.01);
      expect((size.h * aim.zoom) / 2 - Math.abs(at.y)).toBeGreaterThanOrEqual(h / 2 - 0.01);
    }
  }
});

test("recuar tudo mostra a pintura inteira de alto a baixo, e o passeio respeita a distância escolhida", () => {
  for (const [w, h] of [[1440, 900], [375, 812], [2560, 1080]]) {
    const min = farthest(w, h);
    const aim = steer({ x: 0.4, y: 1, zoom: 1 }, { zoom: -9 }, min);
    expect(aim.zoom).toBe(min);
    expect(min).toBeLessThan(1);
    expect(viewSize(w, h).h * min).toBeCloseTo(h, 5);
    expect(offsetOf(aim, viewSize(w, h), w, h).y).toBeCloseTo(0, 5);
    expect(wander(0, min).zoom).toBeCloseTo(min, 5);
  }
});
