import type { Metadata } from "next";
import { TopicLibrary } from "@/components/topics/topic-library";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { getTopicIndex, languagesIn } from "@/lib/catalog";
import { filterTopics, isFiltered, libraryHref, PAGE_SIZE, parseLibraryQuery } from "@/lib/library";
import { directoryPath } from "@/lib/paths";
import { collectionData, pageMetadata } from "@/lib/seo";
import Link from "next/link";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = parseLibraryQuery(await searchParams);
  const suffix = query.page > 1 ? `, page ${query.page}` : "";
  return pageMetadata({
    title: `All Conversation Topics${suffix}`,
    description: `Browse every ConvoMundo conversation topic by language and category${suffix}. Questions, vocabulary and classroom tools.`,
    path: libraryHref("/topics", query),
    index: !isFiltered(query),
  });
}

export default async function TopicsPage({ searchParams }: Props) {
  const query = parseLibraryQuery(await searchParams);
  const index = await getTopicIndex();
  const shown = filterTopics(index, query).slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE);

  return (
    <div className="page">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Conversation topics", path: "/topics" }]} />
      <h1 className="mb-3 text-3xl font-extrabold sm:text-4xl">Conversation topics</h1>
      {/* Plain links to each full directory, for readers who would rather not filter. */}
      <p className="mb-6 text-muted">
        By language:{" "}
        {languagesIn(index).map((language, position) => (
          <span key={language.code}>
            {position > 0 ? ", " : null}
            <Link href={directoryPath(language.code)} className="link">
              {language.name}
            </Link>
          </span>
        ))}
      </p>
      <TopicLibrary topics={index} query={query} basePath="/topics" />
      {isFiltered(query) ? null : <JsonLd data={collectionData("Conversation topics", "/topics", shown)} />}
    </div>
  );
}
