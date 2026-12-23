"use client";

import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SpeakingTimer } from "@/components/ui/speaking-timer";
import { followUpsFor, languageCode } from "@/lib/lesson";

type Slide =
  | { type: "intro" }
  | { type: "question"; questionNumber: number; text: string }
  | { type: "vocabulary"; vocabNumber: number; words: string[] };

const WORDS_PER_SLIDE = 5;

function buildSlides(questions: string[], vocabulary: string[]) {
  const groups: string[][] = [];
  for (let start = 0; start < vocabulary.length; start += WORDS_PER_SLIDE) {
    groups.push(vocabulary.slice(start, start + WORDS_PER_SLIDE));
  }

  const slides: Slide[] = [{ type: "intro" }];
  let used = 0;
  const addVocabulary = () => {
    slides.push({ type: "vocabulary", vocabNumber: used + 1, words: groups[used] });
    used += 1;
  };

  questions.forEach((text, index) => {
    slides.push({ type: "question", questionNumber: index + 1, text });
    if ((index + 1) % 2 === 0 && used < groups.length) addVocabulary();
  });
  while (used < groups.length) addVocabulary();

  return slides;
}

// Summaries are long, so the projector only gets the first two sentences.
function shortSummary(summary?: string) {
  const text = summary?.trim() ?? "";
  const sentences = text.match(/.+?(?:[.!?](?=\s|$)|[。！？]|$)/g);
  return sentences ? sentences.slice(0, 2).join("").trim() : text;
}

const secondaryButton =
  "inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

export function ClassroomMode({
  onClose,
  topicTitle,
  topicLanguage,
  summary,
  questions,
  vocabulary,
  wordsPath,
}: {
  onClose: () => void;
  topicTitle: string;
  topicLanguage?: string;
  summary?: string;
  questions: string[];
  vocabulary: string[];
  wordsPath: string;
}) {
  const slides = useMemo(() => buildSlides(questions, vocabulary), [questions, vocabulary]);
  const followUps = followUpsFor(topicLanguage);
  const lang = languageCode(topicLanguage);

  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [seen, setSeen] = useState<number[]>([]);
  const [followUp, setFollowUp] = useState<number | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  const slide = slides[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === slides.length - 1;

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(Math.max(0, Math.min(slides.length - 1, index)));
      setFollowUp(null);
    },
    [slides.length]
  );

  // Remember which slides the class has had, so "Random" does not repeat them.
  useEffect(() => {
    setSeen((current) => (current.includes(activeIndex) ? current : [...current, activeIndex]));
  }, [activeIndex]);

  const questionSlides = slides.flatMap((item, index) => (item.type === "question" ? [index] : []));

  const goToRandomQuestion = () => {
    const others = questionSlides.filter((index) => index !== activeIndex);
    const unseen = others.filter((index) => !seen.includes(index));
    const pool = unseen.length ? unseen : others;
    if (pool.length) goTo(pool[Math.floor(Math.random() * pool.length)]);
  };

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    rootRef.current?.focus();
    setCanFullscreen(Boolean(document.fullscreenEnabled));

    return () => {
      document.body.style.overflow = previousOverflow;
      if (document.fullscreenElement) void document.exitFullscreen();
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showQr) setShowQr(false);
        else onClose();
        return;
      }
      if (showQr) return;
      // PageUp and PageDown are what most presentation clickers send.
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        goTo(activeIndex - 1);
      }
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goTo, onClose, showQr]);

  const toggleFullscreen = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : rootRef.current?.requestFullscreen();
    request?.catch(() => setCanFullscreen(false));
  };

  const wordsUrl =
    typeof window === "undefined"
      ? wordsPath
      : `${window.location.origin}${wordsPath}${slide.type === "vocabulary" ? `?set=${slide.vocabNumber}` : ""}`;

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex flex-col bg-white outline-none print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Classroom mode"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="min-w-0">
          <div className="truncate text-lg font-bold text-slate-900">{topicTitle}</div>
          <div className="text-sm text-slate-600">
            Slide {activeIndex + 1} of {slides.length}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {vocabulary.length ? (
            <button type="button" onClick={() => setShowQr(true)} className={secondaryButton}>
              Vocabulary QR
            </button>
          ) : null}
          {canFullscreen ? (
            <button type="button" onClick={toggleFullscreen} className={secondaryButton}>
              Full screen
            </button>
          ) : null}
          <button type="button" onClick={onClose} className={secondaryButton}>
            Exit
          </button>
        </div>
      </div>

      <div key={activeIndex} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-6xl flex-col items-center justify-center p-6 text-center">
          {slide.type === "intro" ? (
            <div lang={lang}>
              <h2 className="text-[clamp(2.25rem,6vw,5rem)] leading-tight font-bold text-slate-900">
                {topicTitle}
              </h2>
              <p className="mx-auto mt-6 max-w-4xl text-[clamp(1.125rem,2.4vw,2rem)] leading-relaxed text-slate-700">
                {shortSummary(summary)}
              </p>
            </div>
          ) : null}

          {slide.type === "question" ? (
            <>
              <div className="rounded-full border border-brand-orange-200 bg-brand-orange-100 px-4 py-1.5 font-semibold text-slate-700">
                Question {slide.questionNumber} of {questions.length}
              </div>
              <p
                lang={lang}
                className="mt-6 text-[clamp(2rem,min(5.5vw,9vh),5rem)] leading-tight font-bold text-slate-900"
              >
                {slide.text}
              </p>
              {followUp !== null ? (
                <p
                  lang={lang}
                  aria-live="polite"
                  className="mt-8 text-[clamp(1.5rem,3.5vw,3rem)] font-semibold text-brand-orange-600"
                >
                  {followUps[followUp % followUps.length]}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => setFollowUp((current) => (current === null ? 0 : current + 1))}
                className={`${secondaryButton} mt-8`}
              >
                {followUp === null ? "Show a follow-up" : "Another follow-up"}
              </button>
            </>
          ) : null}

          {slide.type === "vocabulary" ? (
            <>
              <h2 className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold text-slate-700">
                Use these words in your answers
              </h2>
              <ul lang={lang} className="mt-8 flex flex-wrap justify-center gap-4">
                {slide.words.map((word, index) => (
                  <li
                    key={`${word}-${index}`}
                    className="rounded-xl border border-brand-blue-200 bg-brand-blue-100 px-6 py-3 text-[clamp(1.5rem,4vw,3.5rem)] font-semibold text-slate-800"
                  >
                    {word}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
        <button type="button" onClick={() => goTo(activeIndex - 1)} disabled={isFirst} className={secondaryButton}>
          Back
        </button>
        {/* The timer restarts on each new slide. */}
        <SpeakingTimer key={activeIndex} />
        <div className="flex gap-2">
          {questionSlides.length > 1 ? (
            <button type="button" onClick={goToRandomQuestion} className={secondaryButton}>
              Random question
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => (isLast ? onClose() : goTo(activeIndex + 1))}
            className="inline-flex items-center justify-center rounded-lg bg-brand-orange-500 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-orange-600"
          >
            {isLast ? "Done" : isFirst ? "Start" : "Next"}
          </button>
        </div>
      </div>

      {showQr ? (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-white p-6 text-center"
          role="dialog"
          aria-label="Vocabulary QR code"
        >
          <h2 className="text-2xl font-bold text-slate-900 md:text-4xl">Scan for the vocabulary</h2>
          <QRCodeSVG value={wordsUrl} marginSize={4} className="h-[min(60vh,80vw)] w-[min(60vh,80vw)]" />
          <p className="max-w-full text-sm break-all text-slate-600">{wordsUrl}</p>
          <button type="button" onClick={() => setShowQr(false)} className={secondaryButton}>
            Back to the lesson
          </button>
        </div>
      ) : null}
    </div>
  );
}
