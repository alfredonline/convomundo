import type { MetadataRoute } from "next";
import { SITE_BASE_URL } from "@/lib/constants";
import { languagePath, topicPath } from "@/lib/paths";
import { getTopics } from "@/lib/topics";

export const dynamic = "force-dynamic";

// A database error is left to fail the request: a partial sitemap would look like removed pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const topics = await getTopics();
  const languages = [...new Set(topics.flatMap((topic) => topic.language ?? []))];
  const paths = [
    "/",
    "/languages",
    "/work-with-us",
    ...languages.filter((language) => language !== "English").map(languagePath),
  ];

  return [
    ...paths.map((path) => ({ url: `${SITE_BASE_URL}${path}` })),
    ...topics.map((topic) => ({
      url: `${SITE_BASE_URL}${topicPath(topic.language, topic._id)}`,
      lastModified: topic.createdAt,
    })),
  ];
}
