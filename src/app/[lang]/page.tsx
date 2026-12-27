import type { Metadata } from "next";
import Link from "next/link";
import { TopicList } from "@/components/topics/topic-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { categoriesIn } from "@/lib/catalog";
import { CATEGORY_HUB_MINIMUM } from "@/lib/categories";
import { categoryPath, directoryPath, hubPath } from "@/lib/paths";
import { getLanguageOr404 } from "@/lib/route-data";
import { collectionData, pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { language } = await getLanguageOr404((await params).lang);
  return pageMetadata({
    title: `${language.name} Conversation Resources`,
    description: `${plural(language.topicCount, `${language.name} conversation topic`)} with ${language.questionCount} questions, arranged by category for lessons and speaking practice.`,
    path: hubPath(language.code),
  });
}

export default async function LanguageHubPage({ params }: Props) {
  const { language, topics } = await getLanguageOr404((await params).lang);
  const categories = categoriesIn(topics);
  const uncategorised = topics.filter((topic) => !topic.category);

  return (
    <div className="page">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Languages", path: "/languages" },
          { name: language.name, path: hubPath(language.code) },
        ]}
      />
      <h1 className="text-3xl font-extrabold sm:text-4xl">
        {language.name} conversation topics and questions
      </h1>
      <p className="mt-3 text-muted">
        {plural(language.topicCount, "topic")} · {plural(language.questionCount, "question")}
      </p>
      <Link href={directoryPath(language.code)} className="btn btn-primary mt-5">
        Search and filter all {language.name} topics
      </Link>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {categories.map((category) => (
          <section key={category.slug} aria-labelledby={category.slug}>
            <h2 id={category.slug} className="mb-3 text-xl font-bold">
              {category.topics.length >= CATEGORY_HUB_MINIMUM ? (
                <Link href={categoryPath(language.code, category.slug)} className="hover:text-accent hover:underline">
                  {category.name}
                </Link>
              ) : (
                category.name
              )}
            </h2>
            <TopicList topics={[...category.topics].sort((a, b) => a.title.localeCompare(b.title))} />
          </section>
        ))}
        {uncategorised.length ? (
          <section aria-labelledby="more">
            <h2 id="more" className="mb-3 text-xl font-bold">
              More topics
            </h2>
            <TopicList topics={uncategorised} />
          </section>
        ) : null}
      </div>
      <JsonLd data={collectionData(`${language.name} conversation topics`, hubPath(language.code), topics)} />
    </div>
  );
}
