// Miniaturas borradas das pinturas, mostradas enquanto a arte carrega. Rode depois de trocar ou criar uma arte em public/:
// node scripts/blur-previews.mjs
import { readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const files = readdirSync("public", { recursive: true })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".jpg") && !file.startsWith("email/") && !file.startsWith("og-image"))
  .sort();
const previews = {};
for (const file of files) {
  const tiny = await sharp(`public/${file}`).resize({ width: 14 }).webp({ quality: 40 }).toBuffer();
  previews[`/${file}`] = `data:image/webp;base64,${tiny.toString("base64")}`;
}
writeFileSync("src/lib/blur-previews.json", `${JSON.stringify(previews, null, 2)}\n`);
console.log(`${files.length} miniaturas`);
