// Everything the pages list is derived from this index, so a new topic in the database
// shows up in the hubs, the library, related links and the sitemap without code changes.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { TOPIC_REGISTRY } from "@/data/topic-registry";
import { CATEGORIES, categoryBySlug } from "@/lib/categories";
import { languageByName, sortLanguages, type Language } from "@/lib/languages";
import { topicPath } from "@/lib/paths";
import { assignSlugs } from "@/lib/slug";
import { excerpt, firstSentences } from "@/lib/text";
import { getTopicById, getTopics } from "@/lib/topics";
import type { TopicSummary } from "@/lib/types";

const REVALIDATE_SECONDS = 300;

async function buildIndex(): Promise<TopicSummary[]> {
  const topics = await getTopics();
  const slugs = assignSlugs(
    topics.map((topic) => ({
      id: topic._id,
      language: languageByName(topic.language ?? "English").code,
      title: topic.title,
      createdAt: topic.createdAt,
      fixed: TOPIC_REGISTRY[topic._id]?.slug ?? topic.slug,
    }))
  );

  return topics.map((topic) => {
    const language = languageByName(topic.language ?? "English");
    const slug = slugs.get(topic._id)!;
    const category = categoryBySlug(topic.category) ?? categoryBySlug(TOPIC_REGISTRY[topic._id]?.category);
    return {
      id: topic._id,
      title: topic.title,
      slug,
      path: topicPath(language.code, slug),
      languageCode: language.code,
      languageName: language.name,
      htmlLang: language.htmlLang,
      category: category?.slug,
      teaser: excerpt(firstSentences(topic.summary ?? "", 1), 110),
      image: topic.images?.[0],
      questionCount: topic.questions?.length ?? 0,
      vocabularyCount: topic.vocabulary?.length ?? 0,
      exampleCount: topic.exampleSentences?.length ?? 0,
      collocationCount: topic.collocations?.length ?? 0,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
      sampleQuestion: topic.questions?.[0],
    };
  });
}

export const getTopicIndex = cache(
  unstable_cache(buildIndex, ["topic-index"], { revalidate: REVALIDATE_SECONDS, tags: ["topics"] })
);

export const getTopic = cache(
  unstable_cache((id: string) => getTopicById(id), ["topic"], {
    revalidate: REVALIDATE_SECONDS,
    tags: ["topics"],
  })
);

export interface LanguageCount extends Language {
  topicCount: number;
  questionCount: number;
}

/** Only languages that have published topics. */
export function languagesIn(index: TopicSummary[]): LanguageCount[] {
  const counts = new Map<string, LanguageCount>();
  for (const topic of index) {
    const current = counts.get(topic.languageCode) ?? {
      ...languageByName(topic.languageName),
      topicCount: 0,
      questionCount: 0,
    };
    current.topicCount += 1;
    current.questionCount += topic.questionCount;
    counts.set(topic.languageCode, current);
  }
  return [...counts.values()].sort(sortLanguages);
}

/** Only categories that have published topics. */
export function categoriesIn(index: TopicSummary[]) {
  return CATEGORIES.map((category) => ({
    ...category,
    topics: index.filter((topic) => topic.category === category.slug),
  })).filter((category) => category.topics.length > 0);
}

export function relatedTopics(index: TopicSummary[], topic: TopicSummary, limit = 4) {
  if (!topic.category) return [];
  const same = index.filter(
    (item) => item.languageCode === topic.languageCode && item.category === topic.category
  );
  // Start after the current topic, so links are spread across the whole category.
  const ordered = [...same].sort((a, b) => a.title.localeCompare(b.title));
  const at = ordered.findIndex((item) => item.id === topic.id);
  return [...ordered.slice(at + 1), ...ordered.slice(0, at)].slice(0, limit);
}
