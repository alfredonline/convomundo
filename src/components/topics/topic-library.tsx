import { LayoutGrid, List, Search } from "lucide-react";
import Link from "next/link";
import { LibraryForm } from "@/components/topics/library-form";
import { TopicGrid, TopicList } from "@/components/topics/topic-card";
import { categoriesIn, languagesIn } from "@/lib/catalog";
import { filterTopics, libraryHref, PAGE_SIZE, type LibraryQuery } from "@/lib/library";
import { plural } from "@/lib/text";
import type { TopicSummary } from "@/lib/types";

function Pagination({ basePath, query, pages }: { basePath: string; query: LibraryQuery; pages: number }) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap justify-center gap-2">
      {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
        <Link
          key={page}
          href={libraryHref(basePath, query, { page })}
          aria-current={page === query.page ? "page" : undefined}
          aria-label={`Page ${page}`}
          className="btn btn-secondary min-w-11 aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-white"
        >
          {page}
        </Link>
      ))}
    </nav>
  );
}

export function TopicLibrary({
  topics,
  query,
  basePath,
  lockedLanguage,
}: {
  /** Every topic this library can show, before filtering. */
  topics: TopicSummary[];
  query: LibraryQuery;
  basePath: string;
  lockedLanguage?: boolean;
}) {
  const matches = filterTopics(topics, query);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  const shown = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filtered = Boolean(query.q || query.category || query.language);

  return (
    <>
      {/* The key resets the fields when a link changes the filters. */}
      <LibraryForm key={libraryHref(basePath, query, { page: 1 })} action={basePath}>
        <label className="block text-sm font-semibold sm:col-span-2 lg:flex-1">
          Search
          <input type="search" name="q" defaultValue={query.q} placeholder="Topic, e.g. travel" className="field mt-1 font-normal" />
        </label>
        {lockedLanguage ? null : (
          <label className="block text-sm font-semibold">
            Language
            <select name="language" defaultValue={query.language} className="field mt-1 font-normal">
              <option value="">All languages</option>
              {languagesIn(topics).map((language) => (
                <option key={language.code} value={language.code}>
                  {language.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-sm font-semibold">
          Category
          <select name="category" defaultValue={query.category} className="field mt-1 font-normal">
            <option value="">All categories</option>
            {categoriesIn(topics).map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Sort
          <select name="sort" defaultValue={query.sort} className="field mt-1 font-normal">
            <option value="az">A to Z</option>
            <option value="za">Z to A</option>
            <option value="newest">Newest first</option>
          </select>
        </label>
        <input type="hidden" name="view" value={query.view} />
        <button type="submit" className="btn btn-primary self-end">
          <Search aria-hidden className="size-4" />
          Search
        </button>
      </LibraryForm>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted">
          {plural(matches.length, "topic")}
          {pages > 1 ? `, page ${page} of ${pages}` : ""}
          {filtered ? (
            <Link href={libraryHref(basePath, query, { q: "", category: "", language: "", page: 1 })} className="link ml-3">
              Clear filters
            </Link>
          ) : null}
        </p>
        <div className="flex gap-2">
          {(["grid", "list"] as const).map((view) => (
            <Link
              key={view}
              href={libraryHref(basePath, query, { view, page: 1 })}
              aria-current={query.view === view ? "true" : undefined}
              rel="nofollow"
              className="btn btn-secondary px-3 aria-[current=true]:border-ink aria-[current=true]:bg-ink-soft"
            >
              {view === "grid" ? <LayoutGrid aria-hidden className="size-4" /> : <List aria-hidden className="size-4" />}
              <span className="sr-only">{view === "grid" ? "Grid view" : "List view"}</span>
            </Link>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="panel p-8 text-center">
          <h2 className="text-xl font-bold">No topics match</h2>
          <p className="mt-2 text-muted">Try a shorter word, or remove a filter.</p>
          <Link href={basePath} className="btn btn-secondary mt-4">
            Show all topics
          </Link>
        </div>
      ) : query.view === "list" ? (
        <TopicList topics={shown} showLanguage={!lockedLanguage} />
      ) : (
        <TopicGrid topics={shown} showLanguage={!lockedLanguage} headingLevel="h2" />
      )}

      <Pagination basePath={basePath} query={{ ...query, page }} pages={pages} />
    </>
  );
}
