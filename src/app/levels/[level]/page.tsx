import { Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/questions/copy-button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { getLibrary, levelsIn } from "@/lib/catalog";
import { levelBySlug, levelPath } from "@/lib/levels";
import { collectionData, pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

type Props = {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ topic?: string }>;
};

async function findLevel(slug: string) {
  const library = await getLibrary();
  const levels = levelsIn(library);
  const level = levels.find((item) => item.code === levelBySlug(slug)?.code);
  if (!level?.available) notFound();
  const groups = library
    .map((topic) => ({ topic, questions: topic.questions.filter((q) => q.level === level.code) }))
    .filter((group) => group.questions.length)
    .sort((a, b) => a.topic.title.localeCompare(b.topic.title));
  return { level, levels, groups };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { level } = await findLevel((await params).level);
  return pageMetadata({
    title: `${level.code} English Conversation Questions (${level.name})`,
    description: `${plural(level.count, `${level.code} English conversation question`)} by topic. ${level.about}`,
    path: levelPath(level.code),
    index: !(await searchParams).topic,
  });
}

export default async function LevelPage({ params, searchParams }: Props) {
  const { level, levels, groups } = await findLevel((await params).level);
  const { topic: chosen } = await searchParams;
  const shown = chosen ? groups.filter((group) => group.topic.slug === chosen) : groups;
  const path = levelPath(level.code);

  return (
    <div className="page pb-20">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Levels", path: "/levels" },
          { name: level.code, path },
        ]}
      />
      {!chosen ? <JsonLd data={collectionData(`${level.code} conversation questions`, path, groups.map((g) => g.topic))} /> : null}
      <div className={`rounded-2xl p-8 sm:p-12 ${level.tint}`}>
        <h1 className="title-page">{level.code} English conversation questions</h1>
        <p className="mt-3 max-w-2xl text-lg">
          {level.name}. {level.about}
        </p>
        <Link
          href={`/question-generator?level=${level.code.toLowerCase()}${chosen ? `&topic=${chosen}` : ""}`}
          className="btn btn-primary mt-6"
        >
          <Play aria-hidden className="size-4" />
          Practise {level.code} questions
        </Link>
      </div>

      <nav aria-label="Other levels" className="mt-6 flex flex-wrap gap-2">
        {levels
          .filter((item) => item.available)
          .map((item) => (
            <Link key={item.code} href={levelPath(item.code)} className="chip" aria-current={item.code === level.code ? "page" : undefined}>
              {item.code}
            </Link>
          ))}
      </nav>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Filter by topic" className="lg:sticky lg:top-24">
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:block lg:overflow-visible">
            {[{ slug: undefined, title: "All topics" }, ...groups.map((g) => g.topic)].map((item) => (
              <li key={item.title} className="shrink-0">
                <Link
                  href={item.slug ? `${path}?topic=${item.slug}` : path}
                  aria-current={chosen === item.slug ? "page" : undefined}
                  className="block rounded-lg px-3 py-2 font-semibold whitespace-nowrap hover:bg-soft aria-[current=page]:bg-accent-soft"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-12">
          {shown.map(({ topic, questions }) => (
            <section key={topic.id} aria-labelledby={`topic-${topic.slug}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
                <h2 id={`topic-${topic.slug}`} className="text-2xl font-extrabold">
                  {topic.title}
                </h2>
                <Link href={topic.path} className="link text-sm">
                  All {topic.title.toLowerCase()} questions
                </Link>
              </div>
              <ol className="divide-y divide-line">
                {questions.map((question) => (
                  <li key={question.id} className="flex items-start gap-2 py-2">
                    <span className="flex-1 py-2 text-lg leading-snug">{question.text}</span>
                    <CopyButton text={question.text} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
          {!shown.length ? <p className="text-muted">There are no {level.code} questions for this topic yet.</p> : null}
        </div>
      </div>
    </div>
  );
}
