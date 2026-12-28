"use client";

import { Play, Shuffle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ClassroomMode } from "@/components/lesson/classroom-mode";
import { CopyButton } from "@/components/questions/copy-button";
import { track } from "@/lib/analytics";
import { FOLLOW_UPS } from "@/lib/lesson";
import type { Level } from "@/lib/levels";

export interface GeneratorTopic {
  slug: string;
  title: string;
  questions: { text: string; level?: Level; followUps?: string[] }[];
}

export function QuestionGenerator({
  topics,
  levels,
  initialTopic,
  initialLevel,
  drawOnArrival,
}: {
  topics: GeneratorTopic[];
  levels: Level[];
  initialTopic: string;
  initialLevel: string;
  drawOnArrival: boolean;
}) {
  const [topic, setTopic] = useState(initialTopic);
  const [level, setLevel] = useState(initialLevel);
  // Positions in the history let "Previous" go back.
  const [history, setHistory] = useState<{ text: string; slug: string; title: string; followUps?: string[] }[]>([]);
  const [at, setAt] = useState(0);
  const [followUp, setFollowUp] = useState<number | null>(null);
  const [presenting, setPresenting] = useState<string[] | null>(null);

  const pool = topics
    .filter((item) => !topic || item.slug === topic)
    .flatMap((item) =>
      item.questions
        .filter((question) => !level || question.level === level)
        .map((question) => ({ ...question, slug: item.slug, title: item.title }))
    );
  const current = history[at];
  const followUps = current?.followUps ?? FOLLOW_UPS;

  const reset = () => {
    setHistory([]);
    setAt(0);
    setFollowUp(null);
  };

  const next = useCallback(() => {
    setFollowUp(null);
    if (at < history.length - 1) return setAt(at + 1);
    if (!pool.length) return;
    const seen = new Set(history.map((item) => item.text));
    let unused = pool.filter((item) => !seen.has(item.text));
    const restarting = !unused.length;
    if (restarting) unused = pool.filter((item) => item.text !== current?.text);
    const choice = (unused.length ? unused : pool)[Math.floor(Math.random() * (unused.length || pool.length))];
    const kept = restarting ? [] : history;
    setHistory([...kept, choice]);
    setAt(kept.length);
    track("generator_use", { topic: topic || "all", level: level || "all" });
  }, [at, history, pool, current, topic, level]);

  const latestNext = useRef(next);
  useEffect(() => {
    latestNext.current = next;
  }, [next]);

  // Draws once when the address asks for it. After the first paint, so that the server's markup
  // is not changed during hydration.
  useEffect(() => {
    if (!drawOnArrival) return;
    const frame = requestAnimationFrame(() => latestNext.current());
    return () => cancelAnimationFrame(frame);
  }, [drawOnArrival]);

  const present = () => {
    const texts = pool.map((item) => item.text);
    for (let i = texts.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [texts[i], texts[j]] = [texts[j], texts[i]];
    }
    // Start from the question on screen, if there is one.
    setPresenting(current ? [current.text, ...texts.filter((text) => text !== current.text)] : texts);
    track("classroom_launch", { item: topic || "question-generator" });
  };

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="w-full text-sm font-semibold sm:w-64">
          Topic
          <select value={topic} onChange={(e) => { setTopic(e.target.value); reset(); }} className="field mt-1 font-normal">
            <option value="">All topics</option>
            {topics.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="w-full text-sm font-semibold sm:w-48">
          Level
          <select value={level} onChange={(e) => { setLevel(e.target.value); reset(); }} className="field mt-1 font-normal">
            <option value="">All levels</option>
            {levels.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
        <p role="status" className="py-3 text-sm text-muted">
          {pool.length} {pool.length === 1 ? "question" : "questions"}
        </p>
      </div>

      <div className="mt-6 flex min-h-[22rem] flex-col items-center justify-center gap-6 rounded-3xl bg-blue p-6 text-center sm:p-12">
        <div aria-live="polite" className="max-w-3xl">
          {current ? (
            <div key={current.text} className="animate-[fade_200ms_ease-out]">
              <p className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{current.text}</p>
              <p className="mt-4 text-muted">
                From{" "}
                <Link href={`/topics/${current.slug}`} className="link">
                  {current.title}
                </Link>
              </p>
              {followUp !== null ? (
                <p className="mt-4 text-xl font-semibold">{followUps[followUp % followUps.length]}</p>
              ) : null}
            </div>
          ) : (
            <p className="text-xl font-semibold">
              {pool.length ? "Ready when you are." : "No questions match. Choose another topic or level."}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {history.length > 1 ? (
            <button type="button" className="btn btn-secondary" disabled={at === 0} onClick={() => { setAt(at - 1); setFollowUp(null); }}>
              Previous
            </button>
          ) : null}
          <button type="button" onClick={next} disabled={!pool.length} className="btn btn-primary">
            <Shuffle aria-hidden className="size-4" />
            {current ? "Next question" : "Get a question"}
          </button>
          {current ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setFollowUp((value) => (value === null ? 0 : value + 1))}>
                Follow-up
              </button>
              <CopyButton key={current.text} text={current.text} />
            </>
          ) : null}
        </div>
      </div>

      <button type="button" onClick={present} disabled={!pool.length} className="btn btn-secondary mt-6">
        <Play aria-hidden className="size-4" />
        Start conversation mode
      </button>

      {presenting ? (
        <ClassroomMode
          onClose={() => setPresenting(null)}
          topicTitle={topics.find((item) => item.slug === topic)?.title ?? "Conversation questions"}
          questions={presenting}
          vocabulary={[]}
          followUpsByQuestion={Object.fromEntries(pool.map((item) => [item.text, item.followUps]))}
        />
      ) : null}
    </div>
  );
}
