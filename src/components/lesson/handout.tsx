"use client";

import { SITE_NAME } from "@/lib/constants";
import { useBrowserValue } from "@/lib/use-browser";

/** What gets printed: a sheet with the questions and vocabulary, or cut-out speaking cards. */
export function LessonHandout({
  title,
  questions,
  vocabulary,
  format = "sheet",
}: {
  title: string;
  questions: string[];
  vocabulary: string[];
  format?: "sheet" | "cards";
}) {
  // Added after loading, so the page's HTML does not carry every question twice.
  const mounted = useBrowserValue(() => true);
  if (!mounted) return null;

  if (format === "cards") {
    return (
      <div id="handout" className="hidden text-black print:block">
        <ul className="grid grid-cols-2">
          {questions.map((question, index) => (
            <li
              key={index}
              className="flex h-[65mm] break-inside-avoid flex-col justify-between border border-dashed border-line-strong p-5"
            >
              <span className="text-sm font-bold">{title}</span>
              <span className="text-center text-lg font-semibold">{question}</span>
              <span className="text-right text-xs">{SITE_NAME}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div id="handout" className="hidden text-black print:block">
      <p className="text-2xl font-bold">{title}</p>
      <p className="mb-5 text-sm">{SITE_NAME} · convomundo.com</p>
      <ol className="list-decimal space-y-4 pl-6">
        {questions.map((question, index) => (
          <li key={index} className="break-inside-avoid">
            {question}
          </li>
        ))}
      </ol>
      {vocabulary.length ? (
        <div className="mt-8 break-inside-avoid">
          <p className="mb-2 font-bold">Vocabulary</p>
          <p>{vocabulary.join(" · ")}</p>
        </div>
      ) : null}
    </div>
  );
}
