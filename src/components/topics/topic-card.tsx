import Image from "next/image";
import Link from "next/link";
import { plural } from "@/lib/text";
import type { TopicSummary } from "@/lib/types";

export function TopicCard({ topic, level = 3 }: { topic: TopicSummary; level?: 2 | 3 }) {
  const Heading = `h${level}` as const;
  return (
    <Link href={topic.path} data-event="topic_open" data-item={topic.slug} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-soft">
        {topic.image ? (
          <Image
            src={topic.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 20rem, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : null}
      </div>
      <Heading className="mt-3 text-xl font-bold group-hover:text-accent">{topic.title}</Heading>
      <p className="text-sm text-muted">{plural(topic.questionCount, "question")}</p>
    </Link>
  );
}

export function TopicGrid({ topics, level }: { topics: TopicSummary[]; level?: 2 | 3 }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {topics.map((topic) => (
        <li key={topic.id}>
          <TopicCard topic={topic} level={level} />
        </li>
      ))}
    </ul>
  );
}
