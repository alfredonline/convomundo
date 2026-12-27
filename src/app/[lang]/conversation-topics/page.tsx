import type { Metadata } from "next";
import { TopicLibrary } from "@/components/topics/topic-library";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { filterTopics, isFiltered, libraryHref, PAGE_SIZE, parseLibraryQuery } from "@/lib/library";
import { directoryPath, hubPath } from "@/lib/paths";
import { getLanguageOr404 } from "@/lib/route-data";
import { collectionData, pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { language } = await getLanguageOr404((await params).lang);
  const query = { ...parseLibraryQuery(await searchParams), language: "" };
  const suffix = query.page > 1 ? `, page ${query.page}` : "";
  return pageMetadata({
    title: `${language.name} Conversation Topics A–Z${suffix}`,
    description: `Browse ${plural(language.topicCount, `${language.name} conversation topic`)} from A to Z${suffix}. Filter by category and open any topic for questions and vocabulary.`,
    path: libraryHref(directoryPath(language.code), query),
    index: !isFiltered(query),
  });
}

export default async function DirectoryPage({ params, searchParams }: Props) {
  const { language, topics } = await getLanguageOr404((await params).lang);
  const query = { ...parseLibraryQuery(await searchParams), language: "" };
  const path = directoryPath(language.code);
  const shown = filterTopics(topics, query).slice((query.page - 1) * PAGE_SIZE, query.page * PAGE_SIZE);

  return (
    <div className="page">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: language.name, path: hubPath(language.code) },
          { name: "Conversation topics", path },
        ]}
      />
      <h1 className="mb-6 text-3xl font-extrabold sm:text-4xl">{language.name} conversation topics</h1>
      <TopicLibrary topics={topics} query={query} basePath={path} lockedLanguage />
      {isFiltered(query) ? null : (
        <JsonLd data={collectionData(`${language.name} conversation topics`, path, shown)} />
      )}
    </div>
  );
}
