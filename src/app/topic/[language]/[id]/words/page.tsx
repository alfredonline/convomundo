import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { languageCode } from "@/lib/lesson";
import { firstParam } from "@/lib/search-params";
import { getTopicById } from "@/lib/topics";

export const dynamic = "force-dynamic";

// The student view behind the classroom QR code.
export const metadata: Metadata = {
  title: "Vocabulary",
  robots: { index: false },
};

export default async function WordsPage({
  params,
  searchParams,
}: {
  params: Promise<{ language: string; id: string }>;
  searchParams: Promise<{ set?: string | string[] }>;
}) {
  const topic = await getTopicById((await params).id);

  if (!topic) {
    notFound();
  }

  const words = (topic.vocabulary ?? []).filter(Boolean);
  // Matches the groups of five on the classroom slides.
  const set = Number(firstParam((await searchParams).set));
  const current = Number.isInteger(set) && set > 0 ? words.slice((set - 1) * 5, set * 5) : [];

  const list = (items: string[]) => (
    <ul className="space-y-2">
      {items.map((word, index) => (
        <li key={`${word}-${index}`} className="rounded-lg border border-brand-blue-200 bg-brand-blue-50 px-4 py-3 text-xl font-semibold text-slate-800">
          {word}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-md px-4 py-8" lang={languageCode(topic.language)}>
      <h1 className="mb-6 text-3xl font-bold text-slate-900">{topic.title}</h1>
      {current.length ? (
        <>
          {list(current)}
          <h2 className="mt-8 mb-3 text-lg font-bold text-slate-600" lang="en">All words</h2>
        </>
      ) : null}
      {words.length ? list(words) : <p lang="en">No vocabulary for this topic yet.</p>}
    </div>
  );
}
