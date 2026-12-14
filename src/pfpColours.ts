type Colour = { r: number; g: number; b: number };

const AVATARS = [
  "avatars/github.png",
  "avatars/discord.png",
  "avatars/youtube.jpg",
  "avatars/steam.jpg",
  "avatars/myanimelist.jpg",
];
const SIZE = 64;
const TOP_WEIGHT = 3; // how much more the top row counts than the bottom row
const MIN_ACCENT_BRIGHTNESS = 140; // darker picks are lightened so they stay readable on the dark card

function distance(a: Colour, b: Colour) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

// A picture's colours, most prominent first. Greys count too. Pixels count more the higher up
// they are (where hair usually is), so hair colours tend to win.
async function prominentColours(src: string): Promise<Colour[]> {
  const image = new Image();
  image.src = src;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0, SIZE, SIZE);
  const pixels = context.getImageData(0, 0, SIZE, SIZE).data;

  const groups: Record<string, { weight: number; count: number; r: number; g: number; b: number }> = {};
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    // Skip see-through, near-black and near-white (background) pixels
    if (pixels[i + 3] < 200 || Math.max(r, g, b) < 60 || Math.min(r, g, b) > 235) {
      continue;
    }
    // Smooth curve from TOP_WEIGHT on the top row down to 1 on the bottom row
    const fromTop = Math.floor(i / 4 / SIZE) / (SIZE - 1); // 0 = top, 1 = bottom
    const weight = 1 + (TOP_WEIGHT - 1) * (1 - fromTop) ** 2;
    const key = `${r >> 5},${g >> 5},${b >> 5}`;
    groups[key] ??= { weight: 0, count: 0, r: 0, g: 0, b: 0 };
    groups[key].weight += weight;
    groups[key].count += 1;
    groups[key].r += r;
    groups[key].g += g;
    groups[key].b += b;
  }

  return Object.values(groups)
    .sort((a, b) => b.weight - a.weight)
    .map((group) => ({
      r: Math.round(group.r / group.count),
      g: Math.round(group.g / group.count),
      b: Math.round(group.b / group.count),
    }));
}

function readable(colour: Colour): Colour {
  const brightest = Math.max(colour.r, colour.g, colour.b);
  if (brightest >= MIN_ACCENT_BRIGHTNESS) {
    return colour;
  }
  const factor = MIN_ACCENT_BRIGHTNESS / Math.max(brightest, 1);
  return {
    r: Math.min(255, Math.round(colour.r * factor)),
    g: Math.min(255, Math.round(colour.g * factor)),
    b: Math.min(255, Math.round(colour.b * factor)),
  };
}

export async function applyPfpColours() {
  const chosen: Colour[] = [];

  for (const src of AVATARS) {
    const [main, ...rest] = await prominentColours(src).catch(() => [] as Colour[]);
    if (!main) {
      continue;
    }
    // Every picture adds its main colour, plus one more if it is clearly different from the rest
    chosen.push(main);
    const second = rest.find((colour) => chosen.every((other) => distance(colour, other) > 60));
    if (second) {
      chosen.push(second);
    }
  }

  if (chosen.length === 0) {
    return;
  }

  const colour = readable(chosen[Math.floor(Math.random() * chosen.length)]);
  document.documentElement.style.setProperty("--accent", `rgb(${colour.r}, ${colour.g}, ${colour.b})`);
}
