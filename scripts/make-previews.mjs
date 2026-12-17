// Makes a small WebP preview of every picture, shown while the full-quality original loads.
// Runs before every build (npm "prebuild"); run it by hand with `npm run previews`.
// The originals in public/ are never changed. Previews go to public/previews/<same path>.webp
// (for example public/previews/characters/cc.png.webp) and are not committed.
// Needs ffmpeg; without it the site still works and simply loads the originals straight away.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

const PUBLIC = "public";
const OUT = join(PUBLIC, "previews");
// Longest side of the preview, per folder: about 3x the size the pictures are shown at, so the
// preview already looks sharp and the swap to the original is hardly noticeable
const SIZES = { avatars: 260, characters: 160, oshis: 160, artists: 120, covers: 88 };
const QUALITY = 90;
const PICTURE = /\.(png|jpe?g|gif|webp)$/i;

try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  console.warn("make-previews: ffmpeg not found, skipping previews (originals will load directly)");
  process.exit(0);
}

let made = 0;
let upToDate = 0;
for (const [folder, size] of Object.entries(SIZES)) {
  const dir = join(PUBLIC, folder);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) {
    if (!PICTURE.test(name)) continue;
    const source = join(dir, name);
    const preview = join(OUT, folder, `${name}.webp`);
    if (existsSync(preview) && statSync(preview).mtimeMs >= statSync(source).mtimeMs) {
      upToDate++;
      continue;
    }
    mkdirSync(dirname(preview), { recursive: true });
    // First frame only (animated GIFs become a still preview); never enlarged
    const scale = `scale='min(iw,${size})':'min(ih,${size})':force_original_aspect_ratio=decrease`;
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", source, "-frames:v", "1", "-vf", scale, "-c:v", "libwebp", "-quality", String(QUALITY), preview]);
    made++;
  }
}
console.log(`make-previews: ${made} made, ${upToDate} already up to date`);
