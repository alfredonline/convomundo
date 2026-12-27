import type { Metadata } from "next";
import { SHARE_IMAGE, SITE_BASE_URL, SITE_NAME } from "@/lib/constants";

export const absoluteUrl = (path: string) => `${SITE_BASE_URL}${path === "/" ? "/" : path}`;

export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  /** False for searches, filters and personal lessons. */
  index?: boolean;
}): Metadata {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const images = [image ?? SHARE_IMAGE];
  return {
    title: { absolute: fullTitle },
    description,
    ...(index ? { alternates: { canonical: path } } : { robots: { index: false, follow: true } }),
    openGraph: { title: fullTitle, description, url: path, siteName: SITE_NAME, type, images },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

export function breadcrumbData(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function collectionData(name: string, path: string, items: { title: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: absoluteUrl(path),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.title,
        url: absoluteUrl(item.path),
      })),
    },
  };
}
