// Every page is built from this library: published English topics, with levels, corrections
// and published new questions applied. A new topic in the database appears without code changes.
import { unstable_cache } from "next/cache";
import { cache } from "react";
import corrections from "../../content/corrections.json";
import levels from "../../content/levels.json";
import topicText from "../../content/topics.json";
import { DRAFTS } from "@/data/drafts";
import { TOPIC_REGISTRY } from "@/data/topic-registry";
import { CATEGORIES, CATEGORY_PAGE_MINIMUM, categoryBySlug } from "@/lib/categories";
import { LEVELS, LEVEL_MINIMUM, type Level } from "@/lib/levels";
import { categoryPath, topicPath } from "@/lib/paths";
import { kindOf, questionCode, type Question } from "@/lib/questions";
import { assignSlugs } from "@/lib/slug";
import { toBritish } from "@/lib/spelling";
import { excerpt, firstSentences } from "@/lib/text";
import { getTopics } from "@/lib/topics";
import type { LibraryTopic, TopicSummary } from "@/lib/types";

const LEVEL_MAP = levels as Record<string, Record<string, Level>>;
const CORRECTIONS = corrections as Record<string, string>;
const TOPIC_TEXT = topicText as Record<string, { intro?: string; vocabulary?: string[]; exampleSentences?: string[] }>;

async function buildLibrary(): Promise<LibraryTopic[]> {
  const topics = await getTopics("English");
  const slugs = assignSlugs(
    topics.map((topic) => ({
      id: topic._id,
      language: "en",
      title: topic.title,
      createdAt: topic.createdAt,
      fixed: TOPIC_REGISTRY[topic._id]?.slug ?? topic.slug,
    }))
  );

  return topics.map((topic) => {
    const slug = slugs.get(topic._id)!;
    // Database questions keep their order, so shared lesson links still point at the same ones.
    const questions: Question[] = (topic.questions ?? []).map((original) => {
      const code = questionCode(original);
      const text = toBritish(CORRECTIONS[code] ?? original);
      return { id: code, text, level: LEVEL_MAP[topic._id]?.[code], kind: kindOf(text) };
    });
    for (const draft of DRAFTS) {
      if (draft.status !== "published" || draft.topic !== slug) continue;
      questions.push({
        id: questionCode(draft.text),
        text: draft.text,
        level: draft.level,
        kind: kindOf(draft.text),
        ...(draft.followUps ? { followUps: draft.followUps } : {}),
      });
    }

    const counts: Partial<Record<Level, number>> = {};
    for (const question of questions) {
      if (question.level) counts[question.level] = (counts[question.level] ?? 0) + 1;
    }

    const title = toBritish(topic.title);
    const own = TOPIC_TEXT[slug];
    const vocabulary = own?.vocabulary ?? (topic.vocabulary ?? []).map(toBritish);
    const summary = (own?.intro ?? toBritish(topic.summary ?? "")).replace(/^\p{Ll}/u, (letter) => letter.toUpperCase());
    return {
      id: topic._id,
      title,
      slug,
      path: topicPath(slug),
      category: (categoryBySlug(topic.category) ?? categoryBySlug(TOPIC_REGISTRY[topic._id]?.category))?.slug,
      teaser: excerpt(firstSentences(summary, 1), 110),
      image: topic.images?.[0],
      questionCount: questions.length,
      vocabularyCount: vocabulary.length,
      levels: counts,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
      summary,
      questions,
      vocabulary,
      exampleSentences: own?.exampleSentences ?? (topic.exampleSentences ?? []).map(toBritish),
      collocations: (topic.collocations ?? []).map(toBritish),
    };
  });
}

export const getLibrary = cache(
  unstable_cache(buildLibrary, ["english-library"], { revalidate: 300, tags: ["topics"] })
);

export function summaryOf(topic: LibraryTopic): TopicSummary {
  const { id, title, slug, path, category, teaser, image, questionCount, vocabularyCount, levels, createdAt, updatedAt } = topic;
  return { id, title, slug, path, category, teaser, image, questionCount, vocabularyCount, levels, createdAt, updatedAt };
}

/** Categories that have topics, each with where it should link. */
export function categoriesIn<T extends TopicSummary>(topics: T[]) {
  return CATEGORIES.map((category) => {
    const own = topics.filter((topic) => topic.category === category.slug);
    return {
      ...category,
      topics: own,
      questionCount: own.reduce((total, topic) => total + topic.questionCount, 0),
      href: own.length >= CATEGORY_PAGE_MINIMUM ? categoryPath(category.slug) : (own[0]?.path ?? "/topics"),
    };
  }).filter((category) => category.topics.length > 0);
}

/** All six levels with their counts. Only those marked available have a page. */
export function levelsIn(topics: TopicSummary[]) {
  return LEVELS.map((level) => {
    const count = topics.reduce((total, topic) => total + (topic.levels[level.code] ?? 0), 0);
    return { ...level, count, available: count >= LEVEL_MINIMUM };
  });
}

export function relatedTopics<T extends TopicSummary>(topics: T[], topic: TopicSummary, limit = 3) {
  const ordered = [...topics].sort(
    (a, b) =>
      Number(b.category === topic.category) - Number(a.category === topic.category) || a.title.localeCompare(b.title)
  );
  const same = ordered.filter((item) => item.category === topic.category && item.id !== topic.id);
  const at = ordered.findIndex((item) => item.id === topic.id);
  const others = [...ordered.slice(at + 1), ...ordered.slice(0, at)].filter((item) => item.category !== topic.category);
  return [...same, ...others].slice(0, limit);
}
