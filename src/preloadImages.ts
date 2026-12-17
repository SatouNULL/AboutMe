import { profile } from "./profile";

type WithImage = { image: string; alt?: { image: string } };

// Every tab's pictures, in the order they appear on the page: tabs left to right, and inside a
// tab its sections top to bottom (must match MediaPanel and CharactersPanel).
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
  return [...new Set(images)];
}

const AT_ONCE = 4; // a few at a time keeps the order roughly top to bottom without being slow

// Loads the pictures of the tabs that are not open yet, in the background, so switching tabs
// shows them straight away. Starts once the current page has finished loading, so it never
// slows that down; the browser then reuses these when a tab is opened.
export function preloadOtherTabs() {
  const start = () => {
    const queue = imagesInPageOrder();
    const next = () => {
      const src = queue.shift();
      if (!src) return;
      const image = new Image();
      image.decoding = "async";
      image.onload = image.onerror = next;
      image.src = src;
    };
    for (let i = 0; i < AT_ONCE; i++) next();
  };

  if (document.readyState === "complete") {
    start();
  } else {
    window.addEventListener("load", start, { once: true });
  }
}
