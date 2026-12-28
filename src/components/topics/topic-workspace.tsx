"use client";

import { ListChecks, Play, Printer, Scissors, Shuffle, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ClassroomMode } from "@/components/lesson/classroom-mode";
import { LessonHandout } from "@/components/lesson/handout";
import { LessonPanel } from "@/components/lesson/lesson-panel";
import { CopyButton } from "@/components/questions/copy-button";
import { track } from "@/lib/analytics";
import { serializeLesson } from "@/lib/lesson";
import type { Level } from "@/lib/levels";
import { KINDS, type Question } from "@/lib/questions";

/** The interactive part of a topic page. Everything passed as children stays server rendered. */
export function TopicWorkspace({
  slug,
  title,
  summary,
  questions,
  vocabulary,
  wordsPath,
  initialLesson,
  initialLevel,
  header,
  children,
  aside,
}: {
  slug: string;
  title: string;
  summary: string;
  questions: Question[];
  vocabulary: string[];
  wordsPath: string;
  initialLesson: number[];
  initialLevel?: Level;
  header: ReactNode;
  children: ReactNode;
  aside: ReactNode;
}) {
  const [picked, setPicked] = useState(initialLesson);
  const [level, setLevel] = useState<Level | undefined>(initialLevel);
  const [teaching, setTeaching] = useState<string[] | null>(null);
  const [format, setFormat] = useState<"sheet" | "cards">("sheet");
  const [highlight, setHighlight] = useState<number | null>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);

  const levels = useMemo(
    () => [...new Set(questions.flatMap((question) => (question.level ? [question.level] : [])))].sort(),
    [questions]
  );
  const texts = useMemo(() => questions.map((question) => question.text), [questions]);

  // Grouped for reading. A lesson still refers to each question by its original position.
  const groups = useMemo(() => {
    const byKind = KINDS.map((group) => ({
      ...group,
      items: questions
        .map((question, index) => ({ question, index }))
        .filter(({ question }) => question.kind === group.kind && (!level || question.level === level)),
    })).filter((group) => group.items.length);
    // Numbering runs on from one group to the next.
    return byKind.map((group, at) => {
      const before = byKind.slice(0, at).reduce((total, earlier) => total + earlier.items.length, 0);
      return { ...group, items: group.items.map((item, i) => ({ ...item, number: before + i + 1 })) };
    });
  }, [questions, level]);
  const shown = groups.flatMap((group) => group.items);

  // With nothing ticked, conversation mode and printing use the questions on screen.
  const selection = picked.length ? picked.map((index) => texts[index]) : shown.map((item) => item.question.text);
  const followUps = Object.fromEntries(questions.map((question) => [question.text, question.followUps]));

  const updateUrl = (name: string, value: string | undefined) => {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
    // Updates the address bar without asking the server for the page again.
    window.history.replaceState(null, "", url);
  };

  const change = (next: number[]) => {
    if (picked.length === 0 && next.length > 0) track("lesson_create", { item: slug });
    setPicked(next);
    updateUrl("qs", next.length ? serializeLesson(next) : undefined);
    if (!next.length) sheetRef.current?.close();
  };

  const toggle = (index: number) =>
    change(picked.includes(index) ? picked.filter((item) => item !== index) : [...picked, index]);

  const start = () => {
    sheetRef.current?.close();
    track("classroom_launch", { item: slug });
    setTeaching(selection);
  };

  const print = (next: "sheet" | "cards") => {
    sheetRef.current?.close();
    track("print", { item: slug, format: next });
    flushSync(() => setFormat(next));
    window.print();
  };

  const random = () => {
    const others = shown.filter((item) => item.index !== highlight);
    const pool = others.length ? others : shown;
    if (!pool.length) return;
    const next = pool[Math.floor(Math.random() * pool.length)].index;
    setHighlight(next);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`q-${next}`)?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  };

  // The bottom sheet is for small screens only.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && sheetRef.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const panel = <LessonPanel questions={texts} picked={picked} onChange={change} onTeach={start} onPrint={print} />;

  return (
    <>
      <div className={`screen-only page pb-16 ${picked.length ? "pb-28 lg:pb-16" : ""}`}>
        {header}
        <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:flex sm:flex-wrap">
          <button type="button" onClick={start} className="btn btn-primary col-span-3">
            <Play aria-hidden className="size-4" />
            Start conversation mode
          </button>
          <button type="button" onClick={random} className="btn btn-secondary max-sm:px-2">
            <Shuffle aria-hidden className="size-4" />
            <span>
              Random<span className="max-sm:sr-only"> question</span>
            </span>
          </button>
          <button type="button" onClick={() => print("sheet")} className="btn btn-secondary max-sm:px-2">
            <Printer aria-hidden className="size-4" />
            Print
          </button>
          <button type="button" onClick={() => print("cards")} className="btn btn-secondary max-sm:px-2">
            <Scissors aria-hidden className="size-4" />
            <span>
              <span className="max-sm:sr-only">Speaking </span>
              <span className="max-sm:capitalize">cards</span>
            </span>
          </button>
        </div>

        <div className="mt-5 grid items-start gap-12 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="space-y-14">
            <section id="questions" aria-label="Questions">
              {levels.length > 1 ? (
                <div role="group" aria-label="Filter by level" className="mb-5 flex gap-1 sm:mb-8 sm:flex-wrap sm:gap-2">
                  {[undefined, ...levels].map((code) => (
                    <button
                      key={code ?? "all"}
                      type="button"
                      className="chip max-sm:min-w-0 max-sm:flex-1 max-sm:justify-center max-sm:px-0"
                      aria-pressed={level === code}
                      onClick={() => {
                        setLevel(code);
                        updateUrl("level", code?.toLowerCase());
                      }}
                    >
                      {code ?? (
                        <span>
                          All<span className="max-sm:sr-only"> levels</span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="space-y-10">
                {groups.map((group) => (
                  <div key={group.kind}>
                    <h2 className="border-b-2 border-ink pb-2 text-2xl font-extrabold">{group.name}</h2>
                    <ol start={group.items[0].number} className="divide-y divide-line">
                      {group.items.map(({ question, index, number }) => (
                        <li
                          key={question.id}
                          id={`q-${index}`}
                          className={`flex items-start gap-2 py-2 transition-colors ${highlight === index ? "bg-yellow" : picked.includes(index) ? "bg-accent-soft" : ""}`}
                        >
                          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 py-2 pl-2 sm:gap-4">
                            <input
                              type="checkbox"
                              checked={picked.includes(index)}
                              onChange={() => toggle(index)}
                              className="mt-1.5 size-5 shrink-0 accent-accent"
                            />
                            <span aria-hidden className="w-6 shrink-0 pt-0.5 font-bold text-muted tabular-nums">
                              {number}
                            </span>
                            <span className="min-w-0 flex-1 text-lg leading-snug">{question.text}</span>
                          </label>
                          {question.level ? (
                            <span className="mt-2.5 hidden shrink-0 text-xs font-bold text-muted sm:block">
                              {question.level}
                            </span>
                          ) : null}
                          <CopyButton text={question.text} />
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
                {!shown.length ? <p className="text-muted">There are no questions at this level yet.</p> : null}
              </div>
            </section>
            {children}
          </div>

          <div className="space-y-8 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <section id="lesson" aria-labelledby="lesson-heading" className="hidden rounded-2xl bg-soft p-5 lg:block">
              <h2 id="lesson-heading" className="mb-3 text-xl font-extrabold">
                Your question set
              </h2>
              {panel}
            </section>
            {aside}
          </div>
        </div>
      </div>

      {picked.length ? (
        <div className="screen-only fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-3 lg:hidden print:hidden">
          <button type="button" onClick={() => sheetRef.current?.showModal()} className="btn btn-primary w-full">
            <ListChecks aria-hidden className="size-4" />
            Your question set ({picked.length})
          </button>
        </div>
      ) : null}

      {/* A native dialog keeps focus inside, closes on Escape and gives focus back afterwards. */}
      <dialog
        ref={sheetRef}
        aria-label="Your question set"
        onClick={(event) => event.target === event.currentTarget && sheetRef.current?.close()}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-2xl bg-surface p-0 text-text backdrop:bg-ink/50 lg:hidden"
      >
        <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Your question set</h2>
            <button type="button" onClick={() => sheetRef.current?.close()} className="btn btn-secondary px-3">
              <X aria-hidden className="size-4" />
              <span className="sr-only">Close</span>
            </button>
          </div>
          {panel}
        </div>
      </dialog>

      <LessonHandout title={title} questions={selection} vocabulary={vocabulary} format={format} />

      {teaching ? (
        <ClassroomMode
          onClose={() => setTeaching(null)}
          topicTitle={title}
          summary={summary}
          questions={teaching}
          vocabulary={vocabulary}
          wordsPath={wordsPath}
          followUpsByQuestion={followUps}
        />
      ) : null}
    </>
  );
}
