import { describe, expect, it } from "bun:test";
import { voiceFor } from "../src/components/Visitor/Radio/tuner";

describe("idioma do locutor", () => {
  it("português para pt e pt-BR; inglês para os demais", () => {
    expect(["pt", "pt-BR", "en", "es", "ja"].map(voiceFor)).toEqual(["pt", "pt", "en", "en", "en"]);
  });
});
