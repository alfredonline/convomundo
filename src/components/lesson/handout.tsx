"use client";

import { useBrowserValue } from "@/lib/use-browser";
import { SITE_NAME } from "@/lib/constants";

// Only visible on paper.
export function LessonHandout({
  title,
  language,
  htmlLang,
  questions,
  vocabulary,
}: {
  title: string;
  language?: string;
  htmlLang?: string;
  questions: string[];
  vocabulary: string[];
}) {
  // Added after loading, so the page's HTML does not carry every question twice.
  const mounted = useBrowserValue(() => true);
  if (!mounted) return null;

  return (
    <div id="handout" className="hidden text-black print:block" lang={htmlLang || undefined}>
      <p className="text-[18pt] font-bold">{title}</p>
      <p className="mb-3 text-[9pt] text-muted">
        {language} · {SITE_NAME}
      </p>
      <ol className="list-decimal space-y-1.5 pl-6 text-[11pt]">
        {questions.map((question, index) => (
          <li key={`${question}-${index}`} className="break-inside-avoid">
            {question}
          </li>
        ))}
      </ol>
      {vocabulary.length ? (
        <div className="mt-4 break-inside-avoid border-t border-line-strong pt-2 text-[11pt]">
          <strong>Vocabulary: </strong>
          {vocabulary.join(" · ")}
        </div>
      ) : null}
    </div>
  );
}
