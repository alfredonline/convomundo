import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLibrary } from "@/lib/catalog";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ set?: string }>;
};

// The student view behind the conversation mode QR code.
export const metadata: Metadata = { title: "Vocabulary", robots: { index: false } };

export default async function WordsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const topic = (await getLibrary()).find((item) => item.slug === slug);
  if (!topic) notFound();
  // Matches the groups of five on the conversation mode slides.
  const set = Number((await searchParams).set);
  const current = Number.isInteger(set) && set > 0 ? topic.vocabulary.slice((set - 1) * 5, set * 5) : [];

  const list = (items: string[]) => (
    <ul className="space-y-2">
      {items.map((word, index) => (
        <li key={`${word}-${index}`} className="rounded-xl bg-soft px-4 py-3 text-xl font-semibold">
          {word}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <h1 className="mb-6 text-3xl font-extrabold">{topic.title}</h1>
      {current.length ? (
        <>
          {list(current)}
          <h2 className="mt-8 mb-3 text-lg font-bold">All words</h2>
        </>
      ) : null}
      {topic.vocabulary.length ? list(topic.vocabulary) : <p>No vocabulary for this topic yet.</p>}
      <Link href={topic.path} className="link mt-6 inline-block">
        See the questions
      </Link>
    </div>
  );
}
