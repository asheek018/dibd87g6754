/**
 * Image hosts that next/image may optimise (resize + WebP/AVIF). Images from
 * any other host are still shown, just without optimisation.
 * UploadThing serves files from <app-id>.ufs.sh (and the legacy utfs.io).
 */
export const OPTIMIZED_IMAGE_HOSTS = [
  "*.ufs.sh",
  "utfs.io",
  "cdn.prod.website-files.com",
  "images.unsplash.com",
] as const;

function hostMatches(hostname: string, pattern: string) {
  if (pattern.startsWith("*.")) return hostname.endsWith(pattern.slice(1));
  return hostname === pattern;
}

/** True when next/image can optimise this src. */
export function isOptimizableImage(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return !src.endsWith(".svg");
  try {
    const url = new URL(src);
    if (url.protocol !== "https:") return false;
    if (url.pathname.toLowerCase().endsWith(".svg")) return false;
    return OPTIMIZED_IMAGE_HOSTS.some((pattern) => hostMatches(url.hostname, pattern));
  } catch {
    return false;
  }
}
