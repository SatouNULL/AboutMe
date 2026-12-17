import { useEffect, useState } from "react";
import { isFullLoaded, onFullLoaded, previewOf, prioritise } from "../imageLoader";

type ProgressiveImageProps = {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void; // the original failed to load
};

// Shows the small preview first and swaps in the full-quality original once it has loaded.
// If there is no preview (for example in development before running `npm run previews`),
// it shows the original straight away.
export default function ProgressiveImage({ src, alt, className, onError }: ProgressiveImageProps) {
  const [full, setFull] = useState(() => isFullLoaded(src));
  const [noPreview, setNoPreview] = useState(false);

  useEffect(() => {
    if (isFullLoaded(src)) {
      setFull(true);
      return;
    }
    setFull(false);
    prioritise(src);
    return onFullLoaded(src, () => setFull(true));
  }, [src]);

  return (
    <img
      className={className}
      src={full || noPreview ? src : previewOf(src)}
      alt={alt}
      onError={() => (full || noPreview ? onError?.() : setNoPreview(true))}
    />
  );
}
