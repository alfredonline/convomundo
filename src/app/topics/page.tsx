import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TopicGrid } from "@/components/topics/topic-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { categoriesIn, getLibrary, levelsIn, summaryOf } from "@/lib/catalog";
import { filterTopics, parseLibraryQuery } from "@/lib/library";
import { collectionData, pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q, category, level } = parseLibraryQuery(await searchParams);
  return pageMetadata({
    title: "English Speaking Topics and Conversation Questions",
    description: "Browse English speaking topics for adults and ESL classes, and filter them by category and level.",
    path: "/topics",
    index: !q && !category && !level,
  });
}

export default async function TopicsPage({ searchParams }: Props) {
  const query = parseLibraryQuery(await searchParams);
  const library = await getLibrary();
  const matches = filterTopics(library, query).map(summaryOf);
  const filtered = Boolean(query.q || query.category || query.level);

  return (
    <div className="page pb-20">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Topics", path: "/topics" }]} />
      {!filtered ? <JsonLd data={collectionData("English speaking topics", "/topics", matches)} /> : null}
      <h1 className="title-page">English speaking topics</h1>

      {/* A plain form, so searching and filtering work without JavaScript. */}
      <form
        key={`${query.q}|${query.category}|${query.level}`}
        action="/topics"
        role="search"
        className="mt-8 grid gap-3 rounded-2xl bg-soft p-4 sm:grid-cols-2 lg:grid-cols-[1fr_16rem_12rem_auto]"
      >
        <label className="text-sm font-semibold">
          Search
          <input type="search" name="q" defaultValue={query.q} placeholder="For example, travel" className="field mt-1 font-normal" />
        </label>
        <label className="text-sm font-semibold">
          Category
          <select name="category" defaultValue={query.category} className="field mt-1 font-normal">
            <option value="">All categories</option>
            {categoriesIn(library).map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Level
          <select name="level" defaultValue={query.level} className="field mt-1 font-normal">
            <option value="">All levels</option>
            {levelsIn(library)
              .filter((level) => level.count)
              .map((level) => (
                <option key={level.code} value={level.code}>
                  {level.code} {level.name}
                </option>
              ))}
          </select>
        </label>
        <button type="submit" className="btn btn-primary self-end">
          <Search aria-hidden className="size-4" />
          Search
        </button>
      </form>

      <div className="my-6 flex items-center justify-between gap-4">
        <p role="status" className="text-sm font-semibold">
          {plural(matches.length, "topic")}
        </p>
        {filtered ? (
          <Link href="/topics" className="link text-sm">
            Clear filters
          </Link>
        ) : null}
      </div>

      {matches.length ? (
        <TopicGrid topics={matches} level={2} />
      ) : (
        <div className="rounded-2xl bg-soft p-10 text-center">
          <p className="text-lg font-bold">No topics match your search.</p>
          <p className="mt-1 text-muted">
            Try another word, or <Link href="/work-with-us" className="link">suggest a topic</Link>.
          </p>
        </div>
      )}
    </div>
  );
}
