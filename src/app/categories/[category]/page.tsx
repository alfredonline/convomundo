import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicGrid } from "@/components/topics/topic-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { categoriesIn, getLibrary, summaryOf } from "@/lib/catalog";
import { CATEGORY_PAGE_MINIMUM } from "@/lib/categories";
import { categoryPath } from "@/lib/paths";
import { collectionData, pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

type Props = { params: Promise<{ category: string }> };

async function findCategory(slug: string) {
  const category = categoriesIn(await getLibrary()).find((item) => item.slug === slug);
  if (!category || category.topics.length < CATEGORY_PAGE_MINIMUM) notFound();
  return category;
}

const names = (titles: string[]) => titles.join(", ").replace(/, ([^,]*)$/, " and $1").toLowerCase();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await findCategory((await params).category);
  return pageMetadata({
    title: `${category.name}: English Conversation Questions`,
    description: `${plural(category.questionCount, "English conversation question")} about ${names(category.topics.map((t) => t.title))}.`,
    path: categoryPath(category.slug),
  });
}

export default async function CategoryPage({ params }: Props) {
  const category = await findCategory((await params).category);
  const topics = category.topics.map(summaryOf).sort((a, b) => a.title.localeCompare(b.title));
  const path = categoryPath(category.slug);

  return (
    <div className="page pb-20">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Topics", path: "/topics" },
          { name: category.name, path },
        ]}
      />
      <JsonLd data={collectionData(category.name, path, topics)} />
      <div className={`mb-10 rounded-2xl p-8 sm:p-12 ${category.tint}`}>
        <h1 className="title-page">{category.name}</h1>
        <p className="mt-3 text-lg">
          {plural(category.questionCount, "conversation question")} about {names(topics.map((t) => t.title))}.
        </p>
      </div>
      <TopicGrid topics={topics} level={2} />
    </div>
  );
}
