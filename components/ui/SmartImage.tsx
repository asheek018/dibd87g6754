import Image, { type ImageProps } from "next/image";
import { isOptimizableImage } from "@/lib/images";

type SmartImageProps = Omit<ImageProps, "src" | "alt"> & { src: string; alt: string };

/**
 * next/image for every content image. Known hosts (including UploadThing) are
 * resized and served as AVIF/WebP; other hosts are shown as-is so an image URL
 * pasted into the dashboard can never break a page.
 */
export function SmartImage({ src, alt, ...props }: SmartImageProps) {
  if (!src) return null;
  return <Image src={src} alt={alt} unoptimized={!isOptimizableImage(src)} {...props} />;
}
