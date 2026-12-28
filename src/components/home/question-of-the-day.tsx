"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@/lib/analytics";

export interface PoolQuestion {
  text: string;
  topic: string;
  slug: string;
}

export function QuestionOfTheDay({ pool }: { pool: PoolQuestion[] }) {
  const [at, setAt] = useState(0);
  const question = pool[at % pool.length];

  return (
    <div className="mx-auto max-w-4xl text-center">
      <p className="text-sm font-semibold text-ink">{at ? "Another question" : "Question of the day"}</p>
      <div aria-live="polite">
        <p key={at} className="mt-4 animate-[fade_200ms_ease-out] font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
          {question.text}
        </p>
      </div>
      <p className="mt-4 text-muted">
        From{" "}
        <Link href={`/topics/${question.slug}`} className="link">
          {question.topic}
        </Link>
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setAt(at + 1);
            track("generator_use", { place: "home" });
          }}
        >
          Another question
        </button>
        <Link href={`/question-generator?topic=${question.slug}`} className="btn btn-primary">
          Start a conversation
        </Link>
      </div>
    </div>
  );
}
