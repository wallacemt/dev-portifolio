import { test, expect } from "bun:test";
import { offsetOf, steer, viewSize, wander } from "../src/components/Visitor/Hero/look-around";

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
