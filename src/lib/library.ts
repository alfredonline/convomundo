import { foldForSearch } from "./text.ts";
import type { TopicSummary } from "./types";

export interface LibraryQuery {
  q: string;
  category: string;
  level: string;
}

type Params = Record<string, string | string[] | undefined>;

export function parseLibraryQuery(params: Params): LibraryQuery {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };
  return { q: get("q").slice(0, 100), category: get("category"), level: get("level").toUpperCase() };
}

export function filterTopics<T extends TopicSummary>(topics: T[], query: LibraryQuery) {
  const term = foldForSearch(query.q);
  return topics
    .filter(
      (topic) =>
        (!query.category || topic.category === query.category) &&
        (!query.level || Boolean(topic.levels[query.level as keyof TopicSummary["levels"]])) &&
        (!term || foldForSearch(`${topic.title} ${topic.teaser}`).includes(term))
    )
    .sort((a, b) => a.title.localeCompare(b.title));
}
