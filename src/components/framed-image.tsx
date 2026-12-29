import Image from "next/image";

/** Point (x, y) in 0–1 of the photo to focus on, magnified by `zoom` (1 = whole photo). */
export type Framing = { x: number; y: number; zoom: number };

export const FULL_FRAME: Framing = { x: 0.5, y: 0.5, zoom: 1 };

// Fills its positioned parent with a crop of `src`; parent needs `relative overflow-hidden`.
// object-position + transform-origin on the same point keep it in view for any frame/photo ratio.
export function FramedImage({
  src,
  alt,
  framing = FULL_FRAME,
  sizes,
  priority,
  className = "object-cover",
}: {
  src: string;
  alt: string;
  framing?: Framing;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const point = `${framing.x * 100}% ${framing.y * 100}%`;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      style={{ objectPosition: point, transformOrigin: point, transform: `scale(${framing.zoom})` }}
    />
  );
}
