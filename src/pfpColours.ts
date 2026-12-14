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
const GREY_SATURATION = 0.15; // below this a colour counts as grey
const COLOUR_BONUS = 2; // colourful pixels count this much more than grey ones
const SIMILAR_HUE = 30; // colours with hues closer than this (in degrees) go in the same family bucket
const MIN_ACCENT_BRIGHTNESS = 140; // darker picks are lightened so they stay readable on the dark card
const STRONG_SATURATION = 0.45; // the strengthened version of a colour is at least this saturated
const STRONG_MIN_LIGHTNESS = 0.55; // and kept between these lightness levels
const STRONG_MAX_LIGHTNESS = 0.78;
const VARIANT_MIN_DIFFERENCE = 15; // only add a strengthened version if it looks clearly different

function distance(a: Colour, b: Colour) {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

// Hue (0-360), saturation and lightness (0-1) of a colour
function hsl(r: number, g: number, b: number) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const lightness = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) {
    return { hue: 0, saturation: 0, lightness };
  }
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === r / 255) hue = ((g - b) / 255 / delta) % 6;
  else if (max === g / 255) hue = (b - r) / 255 / delta + 2;
  else hue = (r - g) / 255 / delta + 4;
  return { hue: (hue * 60 + 360) % 360, saturation, lightness };
}

// A picture's colours, most prominent first.
// - Pixels are grouped by hue (20 degree slices) and lightness, so all the shades of one hair
//   colour add up together instead of being split into many small groups.
// - Greys count, but colours count double, so colourful hair beats a grey coat or background.
// - Pixels count more the higher up they are (where hair usually is).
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
    let weight = 1 + (TOP_WEIGHT - 1) * (1 - fromTop) ** 2;

    const { hue, saturation, lightness } = hsl(r, g, b);
    const shade = Math.min(2, Math.floor(lightness * 3)); // dark, mid, light
    let key: string;
    if (saturation < GREY_SATURATION) {
      key = `grey-${shade}`;
    } else {
      key = `${Math.floor(hue / 20)}-${shade}`;
      weight *= COLOUR_BONUS;
    }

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

function fromHsl(hue: number, saturation: number, lightness: number): Colour {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - chroma / 2;
  const [r, g, b] =
    hue < 60 ? [chroma, x, 0]
    : hue < 120 ? [x, chroma, 0]
    : hue < 180 ? [0, chroma, x]
    : hue < 240 ? [0, x, chroma]
    : hue < 300 ? [x, 0, chroma]
    : [chroma, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}

// A stronger version of a colour with the same hue: washed-out colours get more saturated
// (a pale hair pink becomes a clear pink) and the lightness is kept in a range that reads well
// on the dark card. Greys are returned unchanged.
function strengthened(colour: Colour): Colour {
  const { hue, saturation, lightness } = hsl(colour.r, colour.g, colour.b);
  if (saturation < GREY_SATURATION) {
    return colour;
  }
  return fromHsl(
    hue,
    Math.max(saturation, STRONG_SATURATION),
    Math.min(Math.max(lightness, STRONG_MIN_LIGHTNESS), STRONG_MAX_LIGHTNESS),
  );
}

type Candidate = { colour: Colour; weight: number; main: boolean };

// Same colour family: both grey, or both colourful with hues within SIMILAR_HUE degrees
function similar(a: Colour, b: Colour) {
  const first = hsl(a.r, a.g, a.b);
  const second = hsl(b.r, b.g, b.b);
  const firstGrey = first.saturation < GREY_SATURATION;
  const secondGrey = second.saturation < GREY_SATURATION;
  if (firstGrey || secondGrey) {
    return firstGrey && secondGrey;
  }
  const hueGap = Math.abs(first.hue - second.hue);
  return Math.min(hueGap, 360 - hueGap) < SIMILAR_HUE;
}

export async function applyPfpColours() {
  const candidates: Candidate[] = [];

  for (const src of AVATARS) {
    const [main, ...rest] = await prominentColours(src).catch(() => [] as Colour[]);
    if (!main) {
      continue;
    }
    // Every picture adds its main colour, plus one more that is clearly different from its own
    // main colour. Overlaps with other pictures are fine: the buckets below handle those, and it
    // means every picture keeps colours of its own even if another picture is removed.
    // The main (usually hair) colour is twice as likely as the second one.
    candidates.push({ colour: main, weight: 1, main: true });
    const second = rest.find((colour) => distance(colour, main) > 60);
    if (second) {
      candidates.push({ colour: second, weight: 0.5, main: false });
    }
  }

  if (candidates.length === 0) {
    return;
  }

  // Each colour also gets a strengthened twin when that looks clearly different, so accents can be
  // either the colour as it is in the picture (matching) or a stronger version of it (variety).
  // The pair splits the original's chance, so the odds of each picture and bucket stay the same.
  for (const candidate of [...candidates]) {
    const strong = strengthened(candidate.colour);
    if (distance(strong, readable(candidate.colour)) > VARIANT_MIN_DIFFERENCE) {
      candidate.weight /= 2;
      candidates.push({ colour: strong, weight: candidate.weight, main: candidate.main });
    }
  }

  // Put colours into family buckets. Main colours go first so each bucket is built around a
  // hair colour; a colour joins the first bucket whose first colour is similar, or starts its own.
  // Comparing with the bucket's first colour (not any member) stops chains like blue -> purple -> pink.
  const ordered = [...candidates].sort((a, b) => Number(b.main) - Number(a.main));
  const buckets: Candidate[][] = [];
  for (const candidate of ordered) {
    const bucket = buckets.find((members) => similar(members[0].colour, candidate.colour));
    if (bucket) {
      bucket.push(candidate);
    } else {
      buckets.push([candidate]);
    }
  }

  // Every family is equally likely; inside it, main colours are twice as likely as second ones
  const bucket = buckets[Math.floor(Math.random() * buckets.length)];
  const total = bucket.reduce((sum, candidate) => sum + candidate.weight, 0);
  let roll = Math.random() * total;
  const picked = bucket.find((candidate) => (roll -= candidate.weight) < 0) ?? bucket[bucket.length - 1];

  const colour = readable(picked.colour);
  document.documentElement.style.setProperty("--accent", `rgb(${colour.r}, ${colour.g}, ${colour.b})`);
}
