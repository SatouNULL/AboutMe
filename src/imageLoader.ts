// Loads every picture in two passes: first a small preview (made by scripts/make-previews.mjs),
// then the full-quality original. Pictures appear quickly as previews and are swapped for the
// originals as those arrive.
//
// Order: all previews first, then all originals, each in page order (header, then tabs left to
// right, sections top to bottom). Pictures on the tab being looked at jump the queue for their
// original, in the order they appear on screen.

const AT_ONCE = 4;

export function previewOf(src: string) {
  return `previews/${src}.webp`;
}

// Turns false as soon as any preview fails to load (for example if a build had no previews);
// from then on every picture loads its original directly instead of trying a preview first.
let previewsWork = true;

export function previewsAvailable() {
  return previewsWork;
}

export function markPreviewsMissing() {
  previewsWork = false;
}

const loadedFull = new Set<string>();
const listeners = new Map<string, Set<() => void>>();

export function isFullLoaded(src: string) {
  return loadedFull.has(src);
}

// Calls back once the original of src has loaded; returns a function to stop listening
export function onFullLoaded(src: string, callback: () => void) {
  if (!listeners.has(src)) listeners.set(src, new Set());
  listeners.get(src)!.add(callback);
  return () => {
    listeners.get(src)?.delete(callback);
  };
}

// Holding on to the loaded originals keeps them decoded in memory, so swapping is instant
const keepDecoded: HTMLImageElement[] = [];

// Originals that finish close together are swapped in the same frame, so the page updates in a
// few calm steps instead of picture by picture
const swapsDue = new Set<string>();
function queueSwap(src: string) {
  if (swapsDue.size === 0) {
    requestAnimationFrame(() => {
      const due = [...swapsDue];
      swapsDue.clear();
      due.forEach(markFullLoaded);
    });
  }
  swapsDue.add(src);
}

function markFullLoaded(src: string) {
  loadedFull.add(src);
  listeners.get(src)?.forEach((callback) => callback());
  listeners.delete(src);
}

const previewQueue: string[] = [];
const fullQueue: string[] = [];
const urgentQueue: string[] = []; // originals for pictures currently on screen
const started = new Set<string>(); // every URL already requested
let running = 0;
let ready = false; // waits for the page itself to finish loading

function nextJob(): { url: string; full?: string } | undefined {
  for (const queue of [urgentQueue, previewQueue, fullQueue]) {
    while (queue.length > 0) {
      const src = queue.shift()!;
      const isPreviewQueue = queue === previewQueue;
      if (isPreviewQueue && !previewsWork) continue;
      const url = isPreviewQueue ? previewOf(src) : src;
      if (started.has(url)) continue;
      started.add(url);
      return isPreviewQueue ? { url } : { url, full: src };
    }
  }
  return undefined;
}

function pump() {
  if (!ready) return;
  while (running < AT_ONCE) {
    const job = nextJob();
    if (!job) return;
    running++;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      running--;
      pump();
      if (!job.full) return;
      const full = job.full;
      // Swap only once the original is decoded and ready to draw: swapping a downloaded but not
      // yet decoded picture can show a blank frame, which flickers across the list.
      keepDecoded.push(image);
      image
        .decode()
        .catch(() => {})
        .then(() => queueSwap(full));
    };
    image.onerror = () => {
      if (!job.full) markPreviewsMissing();
      running--;
      pump();
    };
    image.src = job.url;
  }
}

// Queues every picture of the page, in page order
export function loadAll(sources: string[]) {
  previewQueue.push(...sources);
  fullQueue.push(...sources);
  pump();
}

// A picture just appeared on screen: get its original before the rest
export function prioritise(src: string) {
  if (!loadedFull.has(src) && !started.has(src)) urgentQueue.push(src);
  pump();
}

// Start once the page (and the previews already on screen) have loaded, so this never slows it down
export function startWhenPageLoaded() {
  const start = () => {
    ready = true;
    pump();
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
