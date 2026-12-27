import { notFound } from "next/navigation";
import { getTopicIndex, languagesIn } from "@/lib/catalog";

/** The language in the address and its topics, or a 404 if it has none. */
export async function getLanguageOr404(code: string) {
  const index = await getTopicIndex();
  const language = languagesIn(index).find((item) => item.code === code);
  if (!language) notFound();
  return { language, topics: index.filter((topic) => topic.languageCode === code), index };
}

export async function getTopicSummaryOr404(code: string, slug: string) {
  const data = await getLanguageOr404(code);
  const topic = data.topics.find((item) => item.slug === slug);
  if (!topic) notFound();
  return { ...data, topic };
}
