import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { TopicGrid } from "@/components/topics/topic-card";
import { JsonLd } from "@/components/ui/json-ld";
import { tools } from "@/data/tools";
import { categoriesIn, getTopicIndex, languagesIn } from "@/lib/catalog";
import { SITE_BASE_URL, SITE_NAME } from "@/lib/constants";
import { directoryPath, hubPath } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Conversation Questions for Language Teachers | ConvoMundo",
  description:
    "Explore conversation topics, vocabulary and ready-to-use speaking resources for language teachers and learners.",
  path: "/",
});

export default async function HomePage() {
  const index = await getTopicIndex();
  const languages = languagesIn(index);
  const newest = [...index].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const main = languages.find((language) => language.code === "en") ?? languages[0];
  const featured = newest.filter((topic) => topic.languageCode === main?.code).slice(0, 8);
  // A real question from a real topic, so the preview shows what the product does.
  const preview = featured.find((topic) => topic.sampleQuestion);

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE_BASE_URL}/` }} />

      <section className="border-b border-line bg-surface">
        <div className="page grid items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <h1 className="text-4xl font-extrabold sm:text-5xl">Conversation questions for every classroom.</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">
              Explore conversation topics, vocabulary and ready-to-use speaking resources for language teachers and
              learners.
            </p>
            <form action="/topics" role="search" className="mt-6 flex max-w-xl gap-2">
              <label htmlFor="hero-search" className="sr-only">
                Search conversation topics
              </label>
              <input id="hero-search" type="search" name="q" placeholder="Search a topic, e.g. travel" className="field" />
              <button type="submit" className="btn btn-primary">
                <Search aria-hidden className="size-4" />
                <span className="max-sm:sr-only">Search</span>
              </button>
            </form>
            <ul className="mt-6 flex flex-wrap gap-2">
              {languages.map((language) => (
                <li key={language.code}>
                  <Link href={hubPath(language.code)} className="btn btn-secondary">
                    {language.name}
                    <span className="font-normal text-muted">{plural(language.topicCount, "topic")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {preview ? (
            <figure>
              <div className="panel overflow-hidden shadow-xl shadow-ink/10">
                <div className="flex items-center justify-between border-b border-line px-5 py-3 text-sm text-muted">
                  <span className="font-semibold text-ink">{preview.title}</span>
                  <span>Question 1 of {preview.questionCount}</span>
                </div>
                <p
                  lang={preview.htmlLang}
                  className="font-display flex min-h-56 items-center justify-center px-6 py-10 text-center text-2xl font-bold text-ink sm:text-3xl"
                >
                  {preview.sampleQuestion}
                </p>
              </div>
              <figcaption className="mt-3 text-sm text-muted">
                Classroom mode, showing a question from{" "}
                <Link href={preview.path} className="link">
                  {preview.title} conversation questions
                </Link>
                .
              </figcaption>
            </figure>
          ) : null}
        </div>
      </section>

      {main ? (
        <section className="page mt-16" aria-labelledby="newest">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="newest" className="text-2xl font-bold">
              {main.name} conversation topics
            </h2>
            <Link href={directoryPath(main.code)} className="link inline-flex items-center gap-1">
              All {plural(main.topicCount, `${main.name} topic`)}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <TopicGrid topics={featured} />
        </section>
      ) : null}

      <section className="page mt-16" aria-labelledby="categories">
        <h2 id="categories" className="mb-5 text-2xl font-bold">
          Browse by category
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categoriesIn(index).map((category) => (
            <li key={category.slug}>
              <Link
                href={`/topics?category=${category.slug}`}
                className="panel flex items-center justify-between gap-3 p-5 transition-colors hover:border-ink"
              >
                <span className="font-display text-lg font-bold text-ink">{category.name}</span>
                <span className="text-sm text-muted">{plural(category.topics.length, "topic")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="page mt-16" aria-labelledby="tools">
        <h2 id="tools" className="mb-5 text-2xl font-bold">
          Teaching tools
        </h2>
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <li key={tool.name} className="border-t-2 border-ink pt-4">
              <tool.icon aria-hidden strokeWidth={1.75} className="mb-2 size-6 text-accent" />
              <h3 className="text-lg font-bold">
                <Link href={tool.href} className="hover:text-accent hover:underline">
                  {tool.name}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-muted">{tool.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
