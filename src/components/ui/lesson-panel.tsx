"use client";

import { useState } from "react";

const smallButton =
  "rounded border border-slate-300 bg-white px-2 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40";
const actionButton =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-800 hover:bg-slate-50";

export function LessonPanel({
  questions,
  picked,
  onChange,
  onTeach,
}: {
  questions: string[];
  picked: number[];
  onChange: (picked: number[]) => void;
  onTeach: () => void;
}) {
  const [copy, setCopy] = useState<{ url: string; ok: boolean } | null>(null);

  const move = (position: number, step: number) => {
    const next = [...picked];
    [next[position], next[position + step]] = [next[position + step], next[position]];
    onChange(next);
  };

  const copyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopy({ url, ok: true });
    } catch {
      setCopy({ url, ok: false });
    }
  };

  return (
    <div id="lesson" className="rounded-lg border-2 border-brand-orange-500 bg-white p-6 shadow-md">
      <h3 className="mb-1 text-xl font-bold text-slate-900">Your lesson</h3>
      {picked.length === 0 ? (
        <p className="text-sm text-slate-600">
          Tick questions to build a lesson. Then reorder them, share the link or print them.
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">
            {picked.length} {picked.length === 1 ? "question" : "questions"}
          </p>
          <ol className="mb-4 max-h-80 space-y-2 overflow-y-auto">
            {picked.map((questionIndex, position) => (
              <li key={questionIndex} className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
                <span className="text-sm font-bold text-slate-500">{position + 1}.</span>
                <span className="flex-1 text-sm text-slate-800">{questions[questionIndex]}</span>
                <span className="flex shrink-0 gap-1">
                  <button type="button" className={smallButton} disabled={position === 0} onClick={() => move(position, -1)} aria-label={`Move question ${position + 1} up`}>
                    ↑
                  </button>
                  <button type="button" className={smallButton} disabled={position === picked.length - 1} onClick={() => move(position, 1)} aria-label={`Move question ${position + 1} down`}>
                    ↓
                  </button>
                  <button type="button" className={smallButton} onClick={() => onChange(picked.filter((item) => item !== questionIndex))} aria-label={`Remove question ${position + 1}`}>
                    ×
                  </button>
                </span>
              </li>
            ))}
          </ol>
          <div className="space-y-2">
            <button type="button" onClick={onTeach} className="w-full rounded-lg bg-brand-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-brand-orange-600">
              Teach this lesson
            </button>
            <button type="button" onClick={copyLink} className={actionButton}>
              Copy lesson link
            </button>
            <button type="button" onClick={() => window.print()} className={actionButton}>
              Print handout
            </button>
            <button type="button" onClick={() => onChange([])} className="w-full py-1 text-sm font-semibold text-slate-500 underline">
              Clear lesson
            </button>
          </div>
          <div aria-live="polite">
            {copy?.ok ? <p className="mt-2 text-sm text-slate-600">Link copied.</p> : null}
            {copy && !copy.ok ? (
              <label className="mt-2 block text-sm text-slate-600">
                Copy this link:
                <input readOnly value={copy.url} onFocus={(event) => event.target.select()} className="mt-1 w-full rounded border border-slate-300 p-2" />
              </label>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
