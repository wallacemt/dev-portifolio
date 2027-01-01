import { expect, test } from "bun:test";
import sharp from "sharp";
import { studioArt } from "../src/components/Owner/Login/scene.config";
import { openingDelay } from "../src/components/Owner/Login/use-studio-opening";

test("a abertura espera o mínimo, e a rede lenta não passa do teto", () => {
  expect(openingDelay(true, 100, false)).toBe(600);
  expect(openingDelay(true, 100, true)).toBe(50);
  expect(openingDelay(true, 2500, false)).toBe(0);
  expect(openingDelay(false, 100, false)).toBe(3900);
  expect(openingDelay(false, 9000, true)).toBe(0);
});

/** A mesma conta do `.studio-stage`: pintura em `cover` presa no `focus`. */
function onScreen({ width, height, focus }, [w, h], point) {
  const scale = Math.max(w / width, h / height);
  return {
    x: ((w - width * scale) * focus.x) / 100 + (point.x / 100) * width * scale,
    y: ((h - height * scale) * focus.y) / 100 + (point.y / 100) * height * scale,
  };
}

test("porta, portinhola, lanterna e abajur continuam à vista nas telas usadas", () => {
  for (const screen of [[375, 812], [812, 375], [768, 1024], [1366, 768], [1440, 900]]) {
    const { door, hall } = studioArt[screen[0] > screen[1] ? "landscape" : "portrait"];
    const center = ({ x, y, w, h }) => ({ x: x + w / 2, y: y + h / 2 });
    const points = [[door, center(door.leaf)], [door, center(door.hatch)], [door, door.lantern], [hall, hall.lamp]];
    for (const [art, point] of points) {
      const { x, y } = onScreen(art, screen, point);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(screen[0]);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(screen[1]);
    }
  }
});

test("as pinturas têm o tamanho declarado, e o par da porta é igual", async () => {
  for (const { door, hall } of Object.values(studioArt))
    for (const [file, art] of [[door.closed, door], [door.open, door], [hall.file, hall]]) {
      const { width, height } = await sharp(`public${file}`).metadata();
      expect([width, height]).toEqual([art.width, art.height]);
    }
});

test("a portinhola fica dentro da folha, e a lanterna fora dela", () => {
  for (const { door: { leaf, hatch, lantern } } of Object.values(studioArt)) {
    expect(hatch.x).toBeGreaterThan(leaf.x);
    expect(hatch.y).toBeGreaterThan(leaf.y);
    expect(hatch.x + hatch.w).toBeLessThan(leaf.x + leaf.w);
    expect(hatch.y + hatch.h).toBeLessThan(leaf.y + leaf.h);
    expect(lantern.x).toBeGreaterThan(leaf.x + leaf.w);
  }
});
