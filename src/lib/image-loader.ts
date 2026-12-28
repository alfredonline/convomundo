// The topic images already live on CDNs that resize and serve AVIF or WebP from the URL,
// so they are asked for the size needed instead of being processed again by Next.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://res.cloudinary.com/")) {
    return src.replace("/image/upload/", `/image/upload/f_auto,q_${quality ?? "auto"},c_limit,w_${width}/`);
  }
  if (/^https:\/\/(images|plus)\.unsplash\.com\//.test(src)) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 70));
    url.searchParams.set("auto", "format");
    // An aspect ratio ("ar") in the address asks for a crop; otherwise only resize.
    if (!url.searchParams.has("ar")) url.searchParams.set("fit", "max");
    url.searchParams.delete("h");
    return url.toString();
  }
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
