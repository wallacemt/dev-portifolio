import { describe, expect, it } from "bun:test";
import { existsSync } from "node:fs";
import { DRAWINGS, drawingSrc, easelSrc } from "../src/components/Visitor/drawings";

describe("desenhos", () => {
  it("cada desenho tem o arquivo inteiro e o do cavalete", () => {
    for (const { id } of DRAWINGS) for (const src of [drawingSrc(id), easelSrc(id)]) expect(existsSync(`public${src}`)).toBe(true);
  });
});
