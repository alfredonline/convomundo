import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopicCard } from "@/components/topics/topic-card";
import { TopicWorkspace } from "@/components/topics/topic-workspace";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { getLibrary, relatedTopics, summaryOf } from "@/lib/catalog";
import { categoryBySlug, CATEGORY_PAGE_MINIMUM } from "@/lib/categories";
import { SISTER_PROJECTS } from "@/lib/constants";
import { parseLesson } from "@/lib/lesson";
import { levelBySlug } from "@/lib/levels";
import { categoryPath } from "@/lib/paths";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { firstSentences, plural } from "@/lib/text";
import type { LibraryTopic } from "@/lib/types";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ qs?: string; level?: string }>;
};

const heading = (topic: LibraryTopic) => `${topic.title} conversation questions`;

// Built only from what the topic really has.
function describe(topic: LibraryTopic) {
  const levels = Object.keys(topic.levels).sort();
  const range = levels.length > 1 ? ` for levels ${levels[0]} to ${levels[levels.length - 1]}` : "";
  const extras = topic.vocabulary.length ? ", with vocabulary and a conversation mode" : ", with a conversation mode";
  return `${plural(topic.questionCount, "English conversation question")} about ${topic.title.toLowerCase()}${range}${extras}.`;
}

async function findTopic(slug: string) {
  const library = await getLibrary();
  const topic = library.find((item) => item.slug === slug);
  if (!topic) notFound();
  return { library, topic };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { topic } = await findTopic((await params).slug);
  const { qs, level } = await searchParams;
  return pageMetadata({
    title: `${topic.title} Conversation Questions (ESL)`,
    description: describe(topic),
    path: topic.path,
    image: topic.image,
    type: "article",
    // A filtered view or a personal set of questions is not a page of its own.
    index: !qs && !level,
  });
}

export default async function TopicPage({ params, searchParams }: Props) {
  const { library, topic } = await findTopic((await params).slug);
  const { qs, level } = await searchParams;
  const category = categoryBySlug(topic.category);
  const categorySize = library.filter((item) => item.category === topic.category).length;
  const related = relatedTopics(library, topic);
  const intro = firstSentences(topic.summary, 1);

  const header = (
    <>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Topics", path: "/topics" },
          { name: topic.title, path: topic.path },
        ]}
      />
      {category && categorySize >= CATEGORY_PAGE_MINIMUM ? (
        <Link href={categoryPath(category.slug)} className="link text-sm">
          {category.name}
        </Link>
      ) : null}
      <h1 className="title-page mt-2">{heading(topic)}</h1>
      {intro ? <p className="mt-3 max-w-2xl text-muted sm:mt-4 sm:text-lg">{intro}</p> : null}
      <p className="mt-2 text-sm font-semibold sm:mt-3">
        {plural(topic.questionCount, "question")}
        {topic.vocabulary.length ? ` · ${plural(topic.vocabulary.length, "vocabulary word")}` : ""}
      </p>
    </>
  );

  const list = (id: string, title: string, items: string[], className: string, itemClass: string) =>
    items.length ? (
      <section id={id} aria-labelledby={`${id}-heading`}>
        <h2 id={`${id}-heading`} className="mb-4 text-2xl font-extrabold">
          {title}
        </h2>
        <ul className={className}>
          {items.map((item, position) => (
            <li key={`${item}-${position}`} className={itemClass}>
              {item}
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: heading(topic),
          description: describe(topic),
          url: absoluteUrl(topic.path),
          inLanguage: "en",
          learningResourceType: "Conversation questions",
          ...(category ? { about: category.name } : {}),
          ...(topic.image ? { image: topic.image } : {}),
          ...(topic.createdAt ? { dateCreated: topic.createdAt } : {}),
          ...(topic.updatedAt ? { dateModified: topic.updatedAt } : {}),
          isAccessibleForFree: true,
        }}
      />
      <TopicWorkspace
        key={topic.id}
        slug={topic.slug}
        title={topic.title}
        summary={topic.summary}
        questions={topic.questions}
        vocabulary={topic.vocabulary}
        wordsPath={`${topic.path}/words`}
        initialLesson={parseLesson(typeof qs === "string" ? qs : undefined, topic.questions.length)}
        initialLevel={levelBySlug(String(level))?.code}
        header={header}
        aside={
          <div className="text-sm text-muted">
            <p className="mb-2 font-bold text-ink">Practise more</p>
            <ul className="space-y-3">
              {Object.values(SISTER_PROJECTS).map((project) => (
                <li key={project.url}>
                  <a href={project.url} target="_blank" rel="noopener" className="link">
                    {project.name}
                  </a>
                  <span className="block">{project.description}</span>
                </li>
              ))}
            </ul>
          </div>
        }
      >
        {list("vocabulary", "Useful vocabulary", topic.vocabulary, "grid grid-cols-2 gap-x-6 sm:grid-cols-3", "border-b border-line py-2")}
        {list("examples", "Example sentences", topic.exampleSentences, "divide-y divide-line border-y border-line", "py-3")}
        {list("collocations", "Collocations", topic.collocations, "flex flex-wrap gap-2", "rounded-full bg-soft px-4 py-1.5")}
        {related.length ? (
          <section aria-labelledby="related-heading">
            <h2 id="related-heading" className="mb-4 text-2xl font-extrabold">
              Related topics
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <TopicCard topic={summaryOf(item)} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </TopicWorkspace>
    </>
  );
}
