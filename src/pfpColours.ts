type Colour = { r: number; g: number; b: number };

function distance(a: Colour, b: Colour) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

async function vibrantColours(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0, 64, 64);
  const pixels = context.getImageData(0, 0, 64, 64).data;

  const groups: Record<string, { count: number; r: number; g: number; b: number; saturation: number }> = {};
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    if (pixels[i + 3] < 200 || saturation < 0.45 || max < 110) {
      continue;
    }
    const key = `${r >> 5},${g >> 5},${b >> 5}`;
    groups[key] ??= { count: 0, r: 0, g: 0, b: 0, saturation: 0 };
    groups[key].count += 1;
    groups[key].r += r;
    groups[key].g += g;
    groups[key].b += b;
    groups[key].saturation += saturation;
  }

  return Object.values(groups)
    .sort((a, b) => b.saturation - a.saturation)
    .map((group) => ({
      r: Math.round(group.r / group.count),
      g: Math.round(group.g / group.count),
      b: Math.round(group.b / group.count),
    }));
}

export async function applyPfpColours() {
  const chosen: Colour[] = [];

  for (const src of ["avatars/github.png", "avatars/discord.png", "avatars/youtube.jpg", "avatars/steam.jpg", "avatars/myanimelist.jpg"]) {
    const candidates = await vibrantColours(src).catch(() => []);
    let picked = 0;
    for (const colour of candidates) {
      if (picked < 2 && chosen.every((other) => distance(colour, other) > 60)) {
        chosen.push(colour);
        picked += 1;
      }
    }
  }

  if (chosen.length === 0) {
    return;
  }

  const colour = chosen[Math.floor(Math.random() * chosen.length)];
  document.documentElement.style.setProperty("--accent", `rgb(${colour.r}, ${colour.g}, ${colour.b})`);
}
