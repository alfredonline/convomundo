import type { MetadataRoute } from "next";
import { categoriesIn, getLibrary, levelsIn } from "@/lib/catalog";
import { CATEGORY_PAGE_MINIMUM } from "@/lib/categories";
import { levelPath } from "@/lib/levels";
import { categoryPath } from "@/lib/paths";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

// A database error is left to fail the request: a partial sitemap would look like removed pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const library = await getLibrary();
  const paths = ["/", "/topics", "/levels", "/question-generator", "/teachers", "/about", "/work-with-us", "/privacy"];

  for (const level of levelsIn(library)) if (level.available) paths.push(levelPath(level.code));
  for (const category of categoriesIn(library)) {
    if (category.topics.length >= CATEGORY_PAGE_MINIMUM) paths.push(categoryPath(category.slug));
  }

  return [
    ...paths.map((path) => ({ url: absoluteUrl(path) })),
    ...library.map((topic) => ({ url: absoluteUrl(topic.path), lastModified: topic.updatedAt ?? topic.createdAt })),
  ];
}
