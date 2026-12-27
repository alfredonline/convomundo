import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicGrid } from "@/components/topics/topic-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { CATEGORY_HUB_MINIMUM, categoryBySlug } from "@/lib/categories";
import { categoryPath, hubPath } from "@/lib/paths";
import { getLanguageOr404 } from "@/lib/route-data";
import { collectionData, pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

type Props = { params: Promise<{ lang: string; category: string }> };

async function load(params: Props["params"]) {
  const { lang, category: slug } = await params;
  const { language, topics } = await getLanguageOr404(lang);
  const category = categoryBySlug(slug);
  const matches = topics.filter((topic) => topic.category === slug).sort((a, b) => a.title.localeCompare(b.title));
  if (!category || matches.length === 0) notFound();
  return { language, category, topics: matches };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { language, category, topics } = await load(params);
  return pageMetadata({
    title: `${category.name}: ${language.name} Conversation Topics`,
    description: `${plural(topics.length, `${language.name} conversation topic`)} about ${category.name.toLowerCase()}, each with discussion questions and vocabulary.`,
    path: categoryPath(language.code, category.slug),
    index: topics.length >= CATEGORY_HUB_MINIMUM,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { language, category, topics } = await load(params);
  const path = categoryPath(language.code, category.slug);

  return (
    <div className="page">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: language.name, path: hubPath(language.code) },
          { name: category.name, path },
        ]}
      />
      <h1 className="mb-6 text-3xl font-extrabold sm:text-4xl">
        {category.name}: {language.name} conversation topics
      </h1>
      <TopicGrid topics={topics} headingLevel="h2" />
      <JsonLd data={collectionData(`${category.name}: ${language.name}`, path, topics)} />
    </div>
  );
}
