"use client";

import { ListChecks, Presentation, Printer, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ClassroomMode } from "@/components/lesson/classroom-mode";
import { LessonHandout } from "@/components/lesson/handout";
import { LessonPanel } from "@/components/lesson/lesson-panel";
import { track } from "@/lib/analytics";
import { serializeLesson } from "@/lib/lesson";

/** The interactive part of a topic page. Everything passed as children stays server rendered. */
export function TopicWorkspace({
  slug,
  title,
  languageName,
  htmlLang,
  summary,
  questions,
  vocabulary,
  wordsPath,
  initialLesson,
  header,
  sectionNav,
  children,
  aside,
}: {
  slug: string;
  title: string;
  languageName: string;
  htmlLang: string;
  summary?: string;
  questions: string[];
  vocabulary: string[];
  wordsPath: string;
  initialLesson: number[];
  header: ReactNode;
  sectionNav: ReactNode;
  children: ReactNode;
  aside: ReactNode;
}) {
  const [picked, setPicked] = useState(initialLesson);
  const [isTeaching, setIsTeaching] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);

  // With nothing ticked, classroom mode and the handout use every question.
  const lessonQuestions = useMemo(
    () => (picked.length ? picked.map((index) => questions[index]) : questions),
    [questions, picked]
  );

  const change = (next: number[]) => {
    if (picked.length === 0 && next.length > 0) track("lesson_create", { item: slug });
    setPicked(next);
    const url = new URL(window.location.href);
    if (next.length) url.searchParams.set("qs", serializeLesson(next));
    else url.searchParams.delete("qs");
    // Updates the address bar without asking the server for the page again.
    window.history.replaceState(null, "", url);
    if (!next.length) sheetRef.current?.close();
  };

  const toggle = (index: number) =>
    change(picked.includes(index) ? picked.filter((item) => item !== index) : [...picked, index]);

  const teach = () => {
    sheetRef.current?.close();
    track("classroom_launch", { item: slug });
    setIsTeaching(true);
  };

  const print = () => {
    sheetRef.current?.close();
    track("print", { item: slug });
    window.print();
  };

  // The bottom sheet is for small screens only.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && sheetRef.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const panel = (
    <LessonPanel questions={questions} picked={picked} htmlLang={htmlLang} onChange={change} onTeach={teach} onPrint={print} />
  );

  return (
    <>
      <div className={`screen-only page ${picked.length ? "pb-24 lg:pb-0" : ""}`}>
        {header}
        {questions.length ? (
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={teach} className="btn btn-primary">
              <Presentation aria-hidden className="size-4" />
              Classroom mode
            </button>
            <button type="button" onClick={print} className="btn btn-secondary">
              <Printer aria-hidden className="size-4" />
              Print
            </button>
            <a href="#questions" className="btn btn-secondary">
              <ListChecks aria-hidden className="size-4" />
              Build a lesson
            </a>
          </div>
        ) : null}
        {sectionNav}

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-12">
            <section id="questions" aria-labelledby="questions-heading">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="questions-heading" className="text-2xl font-bold">
                    Conversation questions
                  </h2>
                  <p className="text-sm text-muted">Tick questions to build a lesson.</p>
                </div>
                {questions.length ? (
                  <div className="flex gap-4 text-sm">
                    <button type="button" className="link cursor-pointer" onClick={() => change([...picked, ...questions.map((_, i) => i).filter((i) => !picked.includes(i))])}>
                      Select all
                    </button>
                    <button type="button" className="link cursor-pointer disabled:opacity-40" disabled={!picked.length} onClick={() => change([])}>
                      Clear
                    </button>
                  </div>
                ) : null}
              </div>
              {questions.length ? (
                <ol className="panel divide-y divide-line overflow-hidden">
                  {questions.map((question, index) => (
                    <li key={`${question}-${index}`}>
                      <label className="flex cursor-pointer gap-3 px-4 py-4 transition-colors hover:bg-canvas has-checked:bg-ink-soft sm:px-5">
                        <span aria-hidden className="w-7 shrink-0 text-[1.0625rem] font-semibold text-accent tabular-nums">
                          {index + 1}
                        </span>
                        <span lang={htmlLang || undefined} className="flex-1 text-[1.0625rem] leading-relaxed">
                          {question}
                        </span>
                        <input
                          type="checkbox"
                          checked={picked.includes(index)}
                          onChange={() => toggle(index)}
                          className="mt-1 size-5 shrink-0 accent-ink"
                        />
                      </label>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="panel p-8 text-center text-muted">This topic has no questions yet.</p>
              )}
            </section>
            {children}
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <section aria-labelledby="lesson-heading" className="panel hidden border-t-4 border-t-ink p-5 lg:block">
              <h2 id="lesson-heading" className="mb-3 text-lg font-bold">
                Lesson builder
              </h2>
              {panel}
            </section>
            {aside}
          </div>
        </div>
      </div>

      {picked.length ? (
        <div className="screen-only fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-3 shadow-[0_-4px_16px_rgb(0_0_0/0.08)] lg:hidden print:hidden">
          <button type="button" onClick={() => sheetRef.current?.showModal()} className="btn btn-primary w-full">
            <ListChecks aria-hidden className="size-4" />
            Open lesson ({picked.length} selected)
          </button>
        </div>
      ) : null}

      {/* A native dialog keeps focus inside, closes on Escape and gives focus back afterwards. */}
      <dialog
        ref={sheetRef}
        aria-label="Lesson builder"
        onClick={(event) => event.target === event.currentTarget && sheetRef.current?.close()}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-xl border border-line bg-surface p-0 text-text backdrop:bg-ink/50 lg:hidden"
      >
        <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Lesson builder</h2>
            <button type="button" onClick={() => sheetRef.current?.close()} className="btn btn-secondary px-3">
              <X aria-hidden className="size-4" />
              <span className="sr-only">Close lesson builder</span>
            </button>
          </div>
          {panel}
        </div>
      </dialog>

      <LessonHandout title={title} language={languageName} htmlLang={htmlLang} questions={lessonQuestions} vocabulary={vocabulary} />

      {isTeaching ? (
        <ClassroomMode
          onClose={() => setIsTeaching(false)}
          topicTitle={title}
          topicLanguage={languageName}
          htmlLang={htmlLang}
          summary={summary}
          questions={lessonQuestions}
          vocabulary={vocabulary}
          wordsPath={wordsPath}
        />
      ) : null}
    </>
  );
}
