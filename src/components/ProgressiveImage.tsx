import { useEffect, useState } from "react";
import { isFullLoaded, markPreviewsMissing, onFullLoaded, previewOf, previewsAvailable, prioritise } from "../imageLoader";

type ProgressiveImageProps = {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void; // the original failed to load
};

// Shows the small preview first and swaps in the full-quality original once it has loaded.
// If there is no preview (for example in development before running `npm run previews`), it
// shows the original instead, and every picture after it skips previews altogether.
export default function ProgressiveImage({ src, alt, className, onError }: ProgressiveImageProps) {
  const [full, setFull] = useState(() => isFullLoaded(src));
  const [noPreview, setNoPreview] = useState(() => !previewsAvailable());

  useEffect(() => {
    if (isFullLoaded(src)) {
      setFull(true);
      return;
    }
    setFull(false);
    prioritise(src);
    return onFullLoaded(src, () => setFull(true));
  }, [src]);

  const showingOriginal = full || noPreview;

  return (
    <img
      className={className}
      src={showingOriginal ? src : previewOf(src)}
      // No text while showing a preview, so a missing preview never flashes the name as text
      alt={showingOriginal ? alt : ""}
      onError={() => {
        if (showingOriginal) {
          onError?.();
        } else {
          markPreviewsMissing();
          setNoPreview(true);
        }
      }}
    />
  );
}
