import type { Metadata } from "next";
import Link from "next/link";
import { getTopic } from "@/lib/catalog";
import { getTopicSummaryOr404 } from "@/lib/route-data";

type Props = {
  params: Promise<{ lang: string; slug: string }>;
  searchParams: Promise<{ set?: string | string[] }>;
};

// The student view behind the classroom QR code.
export const metadata: Metadata = { title: "Vocabulary", robots: { index: false } };

export default async function WordsPage({ params, searchParams }: Props) {
  const { lang, slug } = await params;
  const { topic } = await getTopicSummaryOr404(lang, slug);
  const words = (await getTopic(topic.id))?.vocabulary ?? [];
  // Matches the groups of five on the classroom slides.
  const set = Number((await searchParams).set);
  const current = Number.isInteger(set) && set > 0 ? words.slice((set - 1) * 5, set * 5) : [];

  const list = (items: string[]) => (
    <ul lang={topic.htmlLang || undefined} className="space-y-2">
      {items.map((word, index) => (
        <li key={`${word}-${index}`} className="panel px-4 py-3 text-xl font-semibold text-ink">
          {word}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <h1 lang={topic.htmlLang || undefined} className="mb-6 text-3xl font-extrabold">
        {topic.title}
      </h1>
      {current.length ? (
        <>
          {list(current)}
          <h2 className="mt-8 mb-3 text-lg font-bold">All words</h2>
        </>
      ) : null}
      {words.length ? list(words) : <p>No vocabulary for this topic yet.</p>}
      <Link href={topic.path} className="link mt-6 inline-block">
        See the questions
      </Link>
    </div>
  );
}
