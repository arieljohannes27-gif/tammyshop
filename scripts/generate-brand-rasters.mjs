/**
 * Rasterise G3 brand mark for web + Expo icons.
 * Usage: node scripts/generate-brand-rasters.mjs
 * Re-run after replacing public/brand/*.svg with official assets.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const markPath = path.join(root, "apps/website/public/brand/mitchellscab-mark.svg");
const markSvg = fs.readFileSync(markPath);

async function writePng(outPath, size, opts = {}) {
  await fs.promises.mkdir(path.dirname(outPath), { recursive: true });
  await sharp(markSvg)
    .resize(size, size, { fit: "contain", background: opts.background ?? { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outPath);
  console.log("wrote", path.relative(root, outPath));
}

async function main() {
  const webPublic = path.join(root, "apps/website/public");
  await writePng(path.join(webPublic, "icon-192.png"), 192);
  await writePng(path.join(webPublic, "icon-512.png"), 512);
  await writePng(path.join(webPublic, "favicon.png"), 32);
  await writePng(path.join(webPublic, "apple-touch-icon.png"), 180);
  await writePng(path.join(webPublic, "brand/mitchellscab-mark-512.png"), 512);

  for (const app of ["customer-app", "driver-app"]) {
    const assets = path.join(root, "apps", app, "assets");
    await writePng(path.join(assets, "icon.png"), 1024);
    await writePng(path.join(assets, "splash-icon.png"), 512);
    await writePng(path.join(assets, "favicon.png"), 48);
    await writePng(path.join(assets, "android-icon-foreground.png"), 1024);
    // Solid ink background for adaptive icon
    await sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 3,
        background: { r: 17, g: 17, b: 17 },
      },
    })
      .png()
      .toFile(path.join(assets, "android-icon-background.png"));
    console.log("wrote", path.relative(root, path.join(assets, "android-icon-background.png")));
    await writePng(path.join(assets, "android-icon-monochrome.png"), 1024);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
