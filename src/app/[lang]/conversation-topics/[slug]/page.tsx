import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopicWorkspace } from "@/components/topics/topic-workspace";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { getTopic, relatedTopics } from "@/lib/catalog";
import { categoryBySlug, CATEGORY_HUB_MINIMUM } from "@/lib/categories";
import { SISTER_PROJECTS } from "@/lib/constants";
import { parseLesson } from "@/lib/lesson";
import { categoryPath, directoryPath, hubPath } from "@/lib/paths";
import { getTopicSummaryOr404 } from "@/lib/route-data";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { excerpt, firstSentences, plural } from "@/lib/text";
import type { TopicSummary } from "@/lib/types";

type Props = {
  params: Promise<{ lang: string; slug: string }>;
  searchParams: Promise<{ qs?: string | string[] }>;
};

/** English topics have one-word titles, so their heading says what the page is. */
function heading(topic: TopicSummary) {
  return topic.languageCode === "en" ? `${topic.title} Conversation Questions` : topic.title;
}

// Built only from what the topic really has.
function describe(topic: TopicSummary) {
  const count = plural(topic.questionCount, `${topic.languageName} conversation question`);
  const subject = topic.languageCode === "en" ? `about ${topic.title.toLowerCase()}` : `on “${topic.title}”`;
  const extras = [topic.vocabularyCount ? "vocabulary" : "", topic.exampleCount ? "example sentences" : ""].filter(Boolean);
  return excerpt(`Explore ${count} ${subject}, with ${[...extras, "classroom presentation tools"].join(", ").replace(/, ([^,]*)$/, " and $1")}.`, 160);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const { topic } = await getTopicSummaryOr404(lang, slug);
  return pageMetadata({
    title:
      topic.languageCode === "en"
        ? `${topic.title} Conversation Questions for ESL`
        : `${topic.title}: ${topic.languageName} Conversation Questions`,
    description: describe(topic),
    path: topic.path,
    image: topic.image,
    type: "article",
    // A personal selection of questions is not a page of its own.
    index: !(await searchParams).qs,
  });
}

export default async function TopicPage({ params, searchParams }: Props) {
  const { lang, slug } = await params;
  const { topic, index } = await getTopicSummaryOr404(lang, slug);
  const content = await getTopic(topic.id);
  if (!content) notFound();

  const questions = content.questions ?? [];
  const vocabulary = content.vocabulary ?? [];
  const examples = content.exampleSentences ?? [];
  const collocations = content.collocations ?? [];
  const category = categoryBySlug(topic.category);
  const related = relatedTopics(index, topic);
  const qs = (await searchParams).qs;
  const htmlLang = topic.htmlLang || undefined;
  const summary = content.summary ?? "";
  const intro = firstSentences(summary, 2);
  const rest = summary.trim().slice(intro.length).trim();
  const categoryCount = index.filter((item) => item.languageCode === lang && item.category === topic.category).length;

  const sections = [
    { id: "questions", label: "Questions", count: questions.length },
    { id: "vocabulary", label: "Vocabulary", count: vocabulary.length },
    { id: "examples", label: "Example sentences", count: examples.length },
    { id: "collocations", label: "Collocations", count: collocations.length },
  ].filter((section) => section.count > 0);

  const header = (
    <>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: topic.languageName, path: hubPath(lang) },
          { name: "Conversation topics", path: directoryPath(lang) },
          { name: topic.title, path: topic.path },
        ]}
      />
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <p className="eyebrow mb-1">
            {topic.languageName}
            {category ? (
              <>
                {" · "}
                {categoryCount >= CATEGORY_HUB_MINIMUM ? (
                  <Link href={categoryPath(lang, category.slug)} className="hover:underline">
                    {category.name}
                  </Link>
                ) : (
                  category.name
                )}
              </>
            ) : null}
          </p>
          <h1 lang={lang === "en" ? undefined : htmlLang} className="text-3xl font-extrabold sm:text-4xl">
            {heading(topic)}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {plural(questions.length, "question")}
            {vocabulary.length ? ` · ${plural(vocabulary.length, "vocabulary word")}` : ""}
          </p>
          {intro ? (
            <p lang={htmlLang} className="mt-3 max-w-3xl">
              {intro}
            </p>
          ) : null}
          {rest ? (
            <details className="mt-2 max-w-3xl">
              <summary className="link text-sm">Read the full introduction</summary>
              <p lang={htmlLang} className="mt-2">
                {rest}
              </p>
            </details>
          ) : null}
        </div>
        {topic.image ? (
          <div className="relative hidden aspect-[3/2] w-64 shrink-0 overflow-hidden rounded-xl bg-ink-soft md:block">
            <Image src={topic.image} alt="" fill sizes="256px" loading="eager" className="object-cover saturate-[0.85]" />
          </div>
        ) : null}
      </div>
    </>
  );

  const sectionNav =
    sections.length > 1 ? (
      <nav aria-label="On this page" className="mt-6 overflow-x-auto border-b border-line">
        <ul className="flex gap-1 whitespace-nowrap">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="block border-b-2 border-transparent px-3 py-2 text-sm font-semibold text-ink hover:border-accent">
                {section.label} <span className="text-muted">({section.count})</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    ) : null;

  const aside = (
    <div className="border-t border-line pt-4 text-sm text-muted">
      <p className="mb-2 font-semibold text-ink">More for your students</p>
      <ul className="space-y-2">
        {[...(lang === "en" ? [SISTER_PROJECTS.lingjo] : []), SISTER_PROJECTS.linguaTrackr].map((project) => (
          <li key={project.url}>
            <a href={project.url} target="_blank" rel="noopener" className="link">
              {project.name}
            </a>
            <span className="block">{project.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: heading(topic),
          description: describe(topic),
          url: absoluteUrl(topic.path),
          inLanguage: htmlLang,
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
        languageName={topic.languageName}
        htmlLang={topic.htmlLang}
        summary={content.summary}
        questions={questions}
        vocabulary={vocabulary}
        wordsPath={`${topic.path}/words`}
        initialLesson={parseLesson(Array.isArray(qs) ? qs[0] : qs, questions.length)}
        header={header}
        sectionNav={sectionNav}
        aside={aside}
      >
        {vocabulary.length ? (
          <section id="vocabulary" aria-labelledby="vocabulary-heading">
            <h2 id="vocabulary-heading" className="mb-3 text-2xl font-bold">
              Vocabulary
            </h2>
            <ul lang={htmlLang} className="panel grid gap-x-6 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
              {vocabulary.map((word, position) => (
                <li key={`${word}-${position}`} className="border-b border-line py-2 text-[1.0625rem]">
                  {word}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {examples.length ? (
          <section id="examples" aria-labelledby="examples-heading">
            <h2 id="examples-heading" className="mb-3 text-2xl font-bold">
              Example sentences
            </h2>
            <ul lang={htmlLang} className="panel divide-y divide-line">
              {examples.map((sentence, position) => (
                <li key={`${sentence}-${position}`} className="px-5 py-3 text-[1.0625rem]">
                  {sentence}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {collocations.length ? (
          <section id="collocations" aria-labelledby="collocations-heading">
            <h2 id="collocations-heading" className="mb-3 text-2xl font-bold">
              Collocations
            </h2>
            <ul lang={htmlLang} className="flex flex-wrap gap-2">
              {collocations.map((item, position) => (
                <li key={`${item}-${position}`} className="rounded-lg border border-line bg-surface px-3 py-1.5">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {related.length ? (
          <section aria-labelledby="related-heading">
            <h2 id="related-heading" className="mb-3 text-2xl font-bold">
              Related topics
            </h2>
            <ul className="panel divide-y divide-line">
              {related.map((item) => (
                <li key={item.id}>
                  <Link href={item.path} data-event="topic_open" data-item={item.slug} className="block px-5 py-3 font-semibold text-ink hover:bg-ink-soft hover:text-accent">
                    <span lang={item.htmlLang || undefined}>{item.title}</span>
                    {lang === "en" ? " conversation questions" : ""}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </TopicWorkspace>
    </>
  );
}
