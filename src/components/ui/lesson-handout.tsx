import { languageCode } from "@/lib/lesson";
import { SITE_NAME } from "@/lib/constants";

// Only visible on paper.
export function LessonHandout({
  title,
  language,
  questions,
  vocabulary,
}: {
  title: string;
  language?: string;
  questions: string[];
  vocabulary: string[];
}) {
  return (
    <div className="hidden text-black print:block" lang={languageCode(language)}>
      <h1 className="text-[18pt] font-bold">{title}</h1>
      <p className="mb-3 text-[9pt] text-slate-600">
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
        <div className="mt-4 break-inside-avoid border-t border-slate-400 pt-2 text-[11pt]">
          <strong>Vocabulary: </strong>
          {vocabulary.join(" · ")}
        </div>
      ) : null}
    </div>
  );
}
