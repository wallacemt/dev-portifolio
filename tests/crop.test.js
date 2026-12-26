import { expect, test } from "bun:test";
import { fullCrop, maxZoom, panCrop, zoomCrop, zoomOf } from "../src/lib/crop";

const wide = { width: 3000, height: 2000 };
const inside = (crop, size) => crop.x >= 0 && crop.y >= 0 && crop.x + crop.width <= size.width && crop.y + crop.height <= size.height;

test("começa com o maior recorte 4:5, no meio", () => {
  expect(fullCrop(wide)).toEqual({ x: 700, y: 0, width: 1600, height: 2000 });
  expect(fullCrop({ width: 1000, height: 3000 })).toEqual({ x: 0, y: 875, width: 1000, height: 1250 });
});

test("arrastar para no limite da foto", () => {
  expect(panCrop(fullCrop(wide), wide, 9999, 9999)).toEqual({ x: 1400, y: 0, width: 1600, height: 2000 });
  expect(panCrop(fullCrop(wide), wide, -9999, 0).x).toBe(0);
});

test("aproximar mantém o centro, a proporção e a foto inteira por perto", () => {
  const near = zoomCrop(fullCrop(wide), wide, 2);
  expect(near).toEqual({ x: 1100, y: 500, width: 800, height: 1000 });
  expect(zoomOf(near, wide)).toBe(2);
  const corner = panCrop(near, wide, 9999, 9999);
  expect(inside(zoomCrop(corner, wide, 1), wide)).toBe(true);
});

test("não aproxima a ponto de borrar", () => {
  expect(maxZoom(wide)).toBeCloseTo(1600 / 480);
  expect(maxZoom({ width: 400, height: 500 })).toBe(1);
  expect(zoomCrop(fullCrop(wide), wide, 50).width).toBe(480);
});
