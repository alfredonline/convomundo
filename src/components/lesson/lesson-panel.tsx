"use client";

import { ArrowDown, ArrowUp, Link2, Presentation, Printer, Scissors, X } from "lucide-react";
import { useState } from "react";
import { track } from "@/lib/analytics";

export function LessonPanel({
  questions,
  picked,
  onChange,
  onTeach,
  onPrint,
}: {
  questions: string[];
  picked: number[];
  onChange: (picked: number[]) => void;
  onTeach: () => void;
  onPrint: (format: "sheet" | "cards") => void;
}) {
  const [copy, setCopy] = useState<{ url: string; ok: boolean } | null>(null);

  const move = (position: number, step: number) => {
    const next = [...picked];
    [next[position], next[position + step]] = [next[position + step], next[position]];
    onChange(next);
  };

  const copyLink = async () => {
    const url = window.location.href;
    track("lesson_share", { questions: picked.length });
    try {
      await navigator.clipboard.writeText(url);
      setCopy({ url, ok: true });
    } catch {
      setCopy({ url, ok: false });
    }
  };

  const iconButton = "btn btn-secondary min-h-9 px-2";

  if (picked.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line-strong p-4 text-sm text-muted">
        Tick questions to build your own set. You can reorder, share and print it.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          {picked.length} {picked.length === 1 ? "question" : "questions"} selected
        </p>
        <button type="button" onClick={() => onChange([])} className="link cursor-pointer text-sm">
          Clear selection
        </button>
      </div>
      <ol className="mb-4 max-h-[36vh] divide-y divide-line overflow-y-auto border-y border-line">
        {picked.map((questionIndex, position) => (
          <li key={questionIndex} className="flex items-start gap-2 py-2">
            <span className="w-5 shrink-0 text-sm font-bold text-muted">{position + 1}.</span>
            <span className="flex-1 text-sm">
              {questions[questionIndex]}
            </span>
            <span className="flex shrink-0 gap-1">
              <button type="button" className={iconButton} disabled={position === 0} onClick={() => move(position, -1)} aria-label={`Move question ${position + 1} up`}>
                <ArrowUp aria-hidden className="size-4" />
              </button>
              <button type="button" className={iconButton} disabled={position === picked.length - 1} onClick={() => move(position, 1)} aria-label={`Move question ${position + 1} down`}>
                <ArrowDown aria-hidden className="size-4" />
              </button>
              <button type="button" className={iconButton} onClick={() => onChange(picked.filter((item) => item !== questionIndex))} aria-label={`Remove question ${position + 1}`}>
                <X aria-hidden className="size-4" />
              </button>
            </span>
          </li>
        ))}
      </ol>
      <div className="grid gap-2">
        <button type="button" onClick={onTeach} className="btn btn-primary">
          <Presentation aria-hidden className="size-4" />
          Start with these questions
        </button>
        <button type="button" onClick={copyLink} className="btn btn-secondary">
          <Link2 aria-hidden className="size-4" />
          Copy lesson link
        </button>
        <button type="button" onClick={() => onPrint("sheet")} className="btn btn-secondary">
          <Printer aria-hidden className="size-4" />
          Print sheet
        </button>
        <button type="button" onClick={() => onPrint("cards")} className="btn btn-secondary">
          <Scissors aria-hidden className="size-4" />
          Print speaking cards
        </button>
      </div>
      <div aria-live="polite">
        {copy?.ok ? <p className="mt-2 rounded-lg bg-success-soft px-3 py-2 text-sm text-success">Link copied.</p> : null}
        {copy && !copy.ok ? (
          <label className="mt-2 block text-sm text-muted">
            Copy this link:
            <input readOnly value={copy.url} onFocus={(event) => event.target.select()} className="field mt-1" />
          </label>
        ) : null}
      </div>
    </div>
  );
}
