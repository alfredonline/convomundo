export function slugify(text: string) {
  return text
    .replace(/['’]/g, "-")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface SlugInput {
  id: string;
  language: string;
  title: string;
  createdAt?: string;
  /** Slug already published or set in the database. */
  fixed?: string;
}

/**
 * One slug per topic, unique within its language. Fixed slugs are claimed first, then the
 * oldest topic gets the plain slug and later ones get the end of their ID added.
 */
export function assignSlugs(topics: SlugInput[]) {
  const taken = new Set<string>();
  const result = new Map<string, string>();
  const ordered = [...topics].sort(
    (a, b) =>
      Number(Boolean(b.fixed)) - Number(Boolean(a.fixed)) ||
      (a.createdAt ?? "").localeCompare(b.createdAt ?? "") ||
      a.id.localeCompare(b.id)
  );

  for (const topic of ordered) {
    // Titles with no Latin letters (Chinese, for one) fall back to the ID.
    const base = slugify(topic.fixed ?? topic.title) || `topic-${topic.id.slice(-6)}`;
    let slug = base;
    if (taken.has(`${topic.language}/${slug}`)) slug = `${base}-${topic.id.slice(-6)}`;
    if (taken.has(`${topic.language}/${slug}`)) slug = `${base}-${topic.id}`;
    taken.add(`${topic.language}/${slug}`);
    result.set(topic.id, slug);
  }

  return result;
}
