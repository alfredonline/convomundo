import { foldForSearch } from "./text.ts";
import type { TopicSummary } from "./types";

export const PAGE_SIZE = 24;

export interface LibraryQuery {
  q: string;
  language: string;
  category: string;
  sort: "az" | "za" | "newest";
  view: "grid" | "list";
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

export function parseLibraryQuery(params: Params): LibraryQuery {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };
  const sort = get("sort");
  return {
    q: get("q").slice(0, 100),
    language: get("language"),
    category: get("category"),
    sort: sort === "za" || sort === "newest" ? sort : "az",
    view: get("view") === "list" ? "list" : "grid",
    page: Math.max(1, Math.floor(Number(get("page"))) || 1),
  };
}

export function libraryHref(basePath: string, query: LibraryQuery, changes: Partial<LibraryQuery> = {}) {
  const next = { ...query, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.language) params.set("language", next.language);
  if (next.category) params.set("category", next.category);
  if (next.sort !== "az") params.set("sort", next.sort);
  if (next.view !== "grid") params.set("view", next.view);
  if (next.page > 1) params.set("page", String(next.page));
  const text = params.toString();
  return text ? `${basePath}?${text}` : basePath;
}

/** Filtered, sorted or reordered views are for people, not for search engines. */
export function isFiltered(query: LibraryQuery) {
  return Boolean(query.q || query.language || query.category || query.sort !== "az" || query.view !== "grid");
}

export function filterTopics(topics: TopicSummary[], query: LibraryQuery) {
  const term = foldForSearch(query.q);
  const matches = topics.filter(
    (topic) =>
      (!query.language || topic.languageCode === query.language) &&
      (!query.category || topic.category === query.category) &&
      (!term || foldForSearch(`${topic.title} ${topic.teaser}`).includes(term))
  );
  return matches.sort((a, b) => {
    if (query.sort === "newest") return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
    const order = a.title.localeCompare(b.title);
    return query.sort === "za" ? -order : order;
  });
}
