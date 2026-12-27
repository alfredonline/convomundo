"use client";

import { Presentation, Shuffle } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { ClassroomMode } from "@/components/lesson/classroom-mode";
import { track } from "@/lib/analytics";

export interface GeneratorLanguage {
  code: string;
  name: string;
  htmlLang: string;
  topics: { id: string; title: string; path: string; questionCount: number }[];
}

type Drawn = { text: string; topic: string; path: string };

export function QuestionGenerator({ languages }: { languages: GeneratorLanguage[] }) {
  const [code, setCode] = useState(languages[0]?.code ?? "");
  const [chosen, setChosen] = useState<string[]>([]);
  const [current, setCurrent] = useState<Drawn | null>(null);
  const [presenting, setPresenting] = useState<string[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const cache = useRef(new Map<string, string[]>());
  const used = useRef(new Set<string>());

  const language = languages.find((item) => item.code === code);
  if (!language) return <p className="panel p-6 text-muted">There are no topics to draw from yet.</p>;

  const selected = language.topics.filter((topic) => chosen.includes(topic.id));

  const reset = () => {
    setCurrent(null);
    used.current.clear();
  };

  // Questions are fetched only for the topics that were ticked.
  const loadPool = async (): Promise<Drawn[] | null> => {
    setStatus("loading");
    try {
      const pools = await Promise.all(
        selected.map(async (topic) => {
          let questions = cache.current.get(topic.id);
          if (!questions) {
            const response = await fetch(`/api/topics/${topic.id}`);
            if (!response.ok) throw new Error(String(response.status));
            questions = ((await response.json()) as { questions?: string[] }).questions ?? [];
            cache.current.set(topic.id, questions);
          }
          return questions.map((text) => ({ text, topic: topic.title, path: topic.path }));
        })
      );
      setStatus("idle");
      return pools.flat();
    } catch {
      setStatus("error");
      return null;
    }
  };

  const draw = async () => {
    const pool = await loadPool();
    if (!pool?.length) return;
    let unused = pool.filter((item) => !used.current.has(item.text));
    if (!unused.length) {
      used.current.clear();
      unused = pool.filter((item) => item.text !== current?.text);
    }
    const next = (unused.length ? unused : pool)[Math.floor(Math.random() * (unused.length || pool.length))];
    used.current.add(next.text);
    setCurrent(next);
    track("generator_use", { language: code, topics: selected.length });
  };

  const present = async () => {
    const pool = await loadPool();
    if (!pool?.length) return;
    const texts = pool.map((item) => item.text).sort(() => Math.random() - 0.5);
    // Start from the question on screen, if there is one.
    setPresenting(current ? [current.text, ...texts.filter((text) => text !== current.text)] : texts);
    track("classroom_launch", { item: "question-generator" });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="panel p-5">
        <label className="block text-sm font-semibold">
          Language
          <select
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              setChosen([]);
              reset();
            }}
            className="field mt-1 font-normal"
          >
            {languages.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Topics ({selected.length} chosen)</legend>
          <div className="mt-1 mb-2 flex gap-4 text-sm">
            <button type="button" className="link cursor-pointer" onClick={() => { setChosen(language.topics.map((t) => t.id)); reset(); }}>
              Select all
            </button>
            <button type="button" className="link cursor-pointer" onClick={() => { setChosen([]); reset(); }}>
              Clear
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto rounded-lg border border-line">
            {language.topics.map((topic) => (
              <label key={topic.id} className="flex cursor-pointer gap-3 px-3 py-2 hover:bg-canvas">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-ink"
                  checked={chosen.includes(topic.id)}
                  onChange={() => {
                    setChosen((ids) => (ids.includes(topic.id) ? ids.filter((id) => id !== topic.id) : [...ids, topic.id]));
                    reset();
                  }}
                />
                <span lang={language.htmlLang || undefined} className="text-sm">
                  {topic.title}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="panel flex min-h-96 flex-col items-center justify-center gap-6 p-6 text-center">
        <div aria-live="polite">
          {current ? (
            <>
              <p lang={language.htmlLang || undefined} className="font-display text-3xl font-bold text-ink sm:text-4xl">
                {current.text}
              </p>
              <p className="mt-4 text-sm text-muted">
                From{" "}
                <Link href={current.path} className="link">
                  <span lang={language.htmlLang || undefined}>{current.topic}</span>
                </Link>
              </p>
            </>
          ) : (
            <p className="text-muted">
              {selected.length ? "Ready when you are." : "Choose at least one topic to draw a question."}
            </p>
          )}
          {status === "error" ? (
            <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
              The questions could not be loaded. Check your connection and try again.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={draw} disabled={!selected.length || status === "loading"} className="btn btn-primary">
            <Shuffle aria-hidden className="size-4" />
            {current ? "Skip to another" : "Generate a question"}
          </button>
          <button type="button" onClick={present} disabled={!selected.length || status === "loading"} className="btn btn-secondary">
            <Presentation aria-hidden className="size-4" />
            Presentation mode
          </button>
        </div>
      </div>

      {presenting ? (
        <ClassroomMode
          onClose={() => setPresenting(null)}
          topicTitle="Random questions"
          topicLanguage={language.name}
          htmlLang={language.htmlLang}
          questions={presenting}
          vocabulary={[]}
        />
      ) : null}
    </div>
  );
}
