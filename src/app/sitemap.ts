import type { MetadataRoute } from "next";
import { categoriesIn, getTopicIndex, languagesIn } from "@/lib/catalog";
import { CATEGORY_HUB_MINIMUM } from "@/lib/categories";
import { categoryPath, directoryPath, hubPath } from "@/lib/paths";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

// A database error is left to fail the request: a partial sitemap would look like removed pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const index = await getTopicIndex();
  const paths = [
    "/",
    "/topics",
    "/languages",
    "/teaching-tools",
    "/teaching-tools/question-generator",
    "/about",
    "/work-with-us",
  ];

  for (const language of languagesIn(index)) {
    paths.push(hubPath(language.code), directoryPath(language.code));
    for (const category of categoriesIn(index.filter((topic) => topic.languageCode === language.code))) {
      if (category.topics.length >= CATEGORY_HUB_MINIMUM) paths.push(categoryPath(language.code, category.slug));
    }
  }

  return [
    ...paths.map((path) => ({ url: absoluteUrl(path) })),
    ...index.map((topic) => ({
      url: absoluteUrl(topic.path),
      lastModified: topic.updatedAt ?? topic.createdAt,
    })),
  ];
}
