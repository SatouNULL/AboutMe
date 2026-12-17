import { AVATARS } from "./avatars";
import { loadAll, startWhenPageLoaded } from "./imageLoader";
import { profile } from "./profile";

type WithImage = { image: string; alt?: { image: string } };

// Every picture on the site, in the order it appears on the page: the header, then the tabs
// left to right, and inside a tab its sections top to bottom (must match MediaPanel and
// CharactersPanel).
function imagesInPageOrder(): string[] {
  const sections: WithImage[][] = [
    // favourite media
    profile.games,
    profile.lightNovels,
    profile.visualNovels,
    profile.manga,
    profile.anime,
    profile.artists,
    // favourite characters
    profile.oshi,
    profile.waifus,
    profile.bestBoys,
  ];
  const images = sections.flat().flatMap((item) => (item.alt ? [item.image, item.alt.image] : [item.image]));
  return [...new Set([...AVATARS, ...images])];
}

// Previews of everything first, then the full-quality originals, all in page order and also
// for the tabs that are not open yet, so switching tabs shows them straight away.
export function preloadImages() {
  loadAll(imagesInPageOrder());
  startWhenPageLoaded();
}
