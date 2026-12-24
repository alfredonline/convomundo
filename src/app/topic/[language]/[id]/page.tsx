import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHARE_IMAGE, SITE_NAME } from "@/lib/constants";
import { parseLesson } from "@/lib/lesson";
import { topicPath } from "@/lib/paths";
import { firstParam } from "@/lib/search-params";
import { excerpt } from "@/lib/text";
import { getTopicById } from "@/lib/topics";
import { TopicPageClient } from "./topic-page-client";

export const dynamic = "force-dynamic";

type TopicPageProps = {
  params: Promise<{
    language: string;
    id: string;
  }>;
  searchParams: Promise<{
    qs?: string | string[];
  }>;
};

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const topic = await getTopicById(resolvedParams.id);

  if (!topic) {
    return {
      title: "Topic not found",
    };
  }

  // Built from the topic, so a wrong language in the address does not become its own page.
  const path = topicPath(topic.language, topic._id);
  const description = excerpt(
    topic.summary ||
      `Conversation topic: ${topic.title}. Questions, vocabulary, and example sentences for language teaching.`
  );
  const image = topic.images?.[0] ?? SHARE_IMAGE;

  return {
    title: topic.title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: topic.title,
      description,
      type: "article",
      url: path,
      siteName: SITE_NAME,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: topic.title,
      description,
      images: [image],
    },
  };
}

export default async function TopicPage({ params, searchParams }: TopicPageProps) {
  const resolvedParams = await params;
  const topic = await getTopicById(resolvedParams.id);

  if (!topic) {
    notFound();
  }

  const initialLesson = parseLesson(firstParam((await searchParams).qs), topic.questions?.length ?? 0);

  return (
    <TopicPageClient
      key={topic._id}
      topic={topic}
      languageParam={resolvedParams.language}
      initialLesson={initialLesson}
    />
  );
}
