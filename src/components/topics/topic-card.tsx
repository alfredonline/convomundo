import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { plural } from "@/lib/text";
import type { TopicSummary } from "@/lib/types";

export function TopicCard({
  topic,
  showLanguage = false,
  priority = false,
  headingLevel: Heading = "h3",
}: {
  topic: TopicSummary;
  showLanguage?: boolean;
  /** True for images that are on screen when the page opens. */
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Link
      href={topic.path}
      data-event="topic_open"
      data-item={topic.slug}
      className="panel group flex h-full flex-col overflow-hidden transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink"
    >
      <div className="relative aspect-[3/2] bg-ink-soft">
        {topic.image ? (
          <Image
            src={topic.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 302px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            loading={priority ? "eager" : "lazy"}
            className="object-cover saturate-[0.85]"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {showLanguage ? <p className="eyebrow">{topic.languageName}</p> : null}
        <Heading lang={topic.htmlLang || undefined} className="text-lg font-bold">
          {topic.title}
        </Heading>
        {topic.teaser ? (
          <p lang={topic.htmlLang || undefined} className="line-clamp-2 text-sm text-muted">
            {topic.teaser}
          </p>
        ) : null}
        <p className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm text-muted">
          <span>
            {plural(topic.questionCount, "question")}
            {topic.vocabularyCount ? ` · ${plural(topic.vocabularyCount, "word")}` : ""}
          </span>
          <ArrowRight aria-hidden className="size-4 text-accent transition-transform group-hover:translate-x-1" />
        </p>
      </div>
    </Link>
  );
}

export function TopicGrid({
  topics,
  showLanguage,
  headingLevel,
}: {
  topics: TopicSummary[];
  showLanguage?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {topics.map((topic, index) => (
        <li key={topic.id}>
          <TopicCard topic={topic} showLanguage={showLanguage} priority={index < 2} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

export function TopicList({ topics, showLanguage }: { topics: TopicSummary[]; showLanguage?: boolean }) {
  return (
    <ul className="panel divide-y divide-line">
      {topics.map((topic) => (
        <li key={topic.id}>
          <Link
            href={topic.path}
            data-event="topic_open"
            data-item={topic.slug}
            className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3 hover:bg-ink-soft"
          >
            <span lang={topic.htmlLang || undefined} className="font-semibold text-ink">
              {topic.title}
            </span>
            <span className="text-sm text-muted">
              {showLanguage ? `${topic.languageName} · ` : ""}
              {plural(topic.questionCount, "question")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
