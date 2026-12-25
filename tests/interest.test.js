import { expect, test } from "bun:test";
import { interestSchema, interestToForm, interestToPayload } from "../src/lib/validations/interest";
import { spotifyEmbed } from "../src/lib/spotify";

const ID = "37i9dQZF1DXcBWIGoYBM5M";

test("só links do Spotify viram player, sem reaproveitar o texto digitado", () => {
  expect(spotifyEmbed(`https://open.spotify.com/intl-pt/playlist/${ID}?si=x`)).toBe(`https://open.spotify.com/embed/playlist/${ID}`);
  expect(spotifyEmbed(`https://open.spotify.com.evil.com/playlist/${ID}`)).toBeNull();
  expect(spotifyEmbed(`https://open.spotify.com/user/${ID}`)).toBeNull();
});

test("embed inválido só bloqueia em música e é descartado nas outras categorias", () => {
  const form = { ...interestToForm("music"), title: "X", embedUrl: "nada" };
  expect(interestSchema.safeParse(form).error.issues[0].path).toEqual(["embedUrl"]);
  expect(interestSchema.safeParse({ ...form, category: "book" }).success).toBe(true);
  expect(interestToPayload({ ...form, category: "book" })).toMatchObject({ embedUrl: null, note: null, status: null });
});
