import { expect, test } from "bun:test";
import { needsUpload, portraitSchema, portraitToForm, portraitToPayload } from "../src/lib/validations/portrait";

const crop = { x: 0, y: 0, width: 800, height: 1000 };

test("a foto só sobe quando é nova ou quando a do site ganha recorte", () => {
  expect(needsUpload({ url: "blob:x", crop: null, alt: "" })).toBe(true);
  expect(needsUpload({ url: "/landing/retrato-laje.jpg", crop, alt: "" })).toBe(true);
  expect(needsUpload({ url: "/landing/retrato-laje.jpg", crop: null, alt: "" })).toBe(false);
  expect(needsUpload({ url: "https://res.cloudinary.com/x/a.jpg", crop, alt: "" })).toBe(false);
});

test("pede foto e descrição, e envia só o que a API aceita", () => {
  expect(portraitSchema.safeParse(portraitToForm()).success).toBe(false);
  const photo = { id: "1", url: "/landing/retrato-laje.jpg", crop: null, alt: "  Na laje  ", preview: "/p.jpg" };
  expect(portraitToPayload(portraitToForm(photo))).toEqual({ url: photo.url, crop: null, alt: "Na laje" });
});
