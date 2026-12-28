"use client";

import { LayoutList, Maximize, QrCode, Shuffle, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SpeakingTimer } from "@/components/lesson/speaking-timer";
import { FOLLOW_UPS } from "@/lib/lesson";
import { useBrowserValue } from "@/lib/use-browser";
import { firstSentences } from "@/lib/text";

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

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

const secondaryButton = "btn btn-secondary";

export function ClassroomMode({
  onClose,
  topicTitle,
  summary,
  questions: lessonQuestions,
  vocabulary,
  wordsPath,
  followUpsByQuestion,
}: {
  onClose: () => void;
  topicTitle: string;
  followUpsByQuestion?: Record<string, string[] | undefined>;
  summary?: string;
  questions: string[];
  vocabulary: string[];
  /** The student vocabulary page. Without it there is no QR code. */
  wordsPath?: string;
}) {
  const [shuffledQuestions, setShuffledQuestions] = useState<string[] | null>(null);
  const questions = shuffledQuestions ?? lessonQuestions;
  const slides = useMemo(() => buildSlides(questions, vocabulary), [questions, vocabulary]);

  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [seen, setSeen] = useState<number[]>([]);
  const [followUp, setFollowUp] = useState<number | null>(null);
  const [showQr, setShowQr] = useState(false);
  const canFullscreen = useBrowserValue(() => Boolean(document.fullscreenEnabled));
  const [showOverview, setShowOverview] = useState(false);
  const [showWords, setShowWords] = useState(false);

  const slide = slides[activeIndex];
  // A question's own follow-ups come before the general ones.
  const followUps = slide.type === "question" ? (followUpsByQuestion?.[slide.text] ?? FOLLOW_UPS) : FOLLOW_UPS;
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
  // Record each slide as it is shown, so "Random question" can avoid it.
  if (!seen.includes(activeIndex)) setSeen([...seen, activeIndex]);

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
        else if (showOverview) setShowOverview(false);
        else onClose();
        return;
      }
      if (showQr || showOverview) return;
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
  }, [activeIndex, goTo, onClose, showOverview, showQr]);

  const toggleShuffle = () => {
    setShuffledQuestions((current) => (current ? null : shuffled(lessonQuestions)));
    setSeen([]);
    goTo(slide.type === "intro" ? 0 : 1);
  };

  const toggleFullscreen = () => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : rootRef.current?.requestFullscreen();
    // A refused request leaves the lesson as it was.
    request?.catch(() => {});
  };

  const wordsUrl =
    typeof window === "undefined" || !wordsPath
      ? (wordsPath ?? "")
      : `${window.location.origin}${wordsPath}${slide.type === "vocabulary" ? `?set=${slide.vocabNumber}` : ""}`;

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex flex-col bg-surface outline-none print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Conversation mode"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <div className="truncate text-lg font-bold text-ink">{topicTitle}</div>
          <div className="text-sm text-muted">
            Slide {activeIndex + 1} of {slides.length}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {lessonQuestions.length > 1 ? (
            <button
              type="button"
              onClick={toggleShuffle}
              aria-pressed={shuffledQuestions !== null}
              className={`${secondaryButton} aria-pressed:border-ink aria-pressed:bg-ink-soft`}
            >
              <Shuffle aria-hidden className="size-4" />
              <span className="max-sm:sr-only">Shuffle</span>
            </button>
          ) : null}
          <button type="button" onClick={() => setShowOverview(true)} className={secondaryButton}>
            <LayoutList aria-hidden className="size-4" />
            <span className="max-sm:sr-only">All questions</span>
          </button>
          {vocabulary.length && wordsPath ? (
            <button type="button" onClick={() => setShowQr(true)} className={secondaryButton}>
              <QrCode aria-hidden className="size-4" />
              <span className="max-sm:sr-only">Vocabulary QR</span>
            </button>
          ) : null}
          {canFullscreen ? (
            <button type="button" onClick={toggleFullscreen} className={secondaryButton}>
              <Maximize aria-hidden className="size-4" />
              <span className="max-sm:sr-only">Full screen</span>
            </button>
          ) : null}
          <button type="button" onClick={onClose} className={secondaryButton}>
            <X aria-hidden className="size-4" />
            <span className="max-sm:sr-only">Exit</span>
          </button>
        </div>
      </div>

      <div key={activeIndex} className="min-h-0 flex-1 animate-[fade_200ms_ease-out] overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-6xl flex-col items-center justify-center p-6 text-center">
          {slide.type === "intro" ? (
            <div>
              <h2 className="text-[clamp(2.25rem,6vw,5rem)] leading-tight font-bold text-ink">
                {topicTitle}
              </h2>
              <p className="mx-auto mt-6 max-w-4xl text-[clamp(1.125rem,2.4vw,2rem)] leading-relaxed text-text">
                {firstSentences(summary ?? "", 2)}
              </p>
            </div>
          ) : null}

          {slide.type === "question" ? (
            <>
              <div className="rounded-full border border-accent bg-accent-soft px-4 py-1.5 font-semibold text-text">
                Question {slide.questionNumber} of {questions.length}
              </div>
              <p
               
                className="mt-6 text-[clamp(2rem,min(5.5vw,9vh),5rem)] leading-tight font-bold text-ink"
              >
                {slide.text}
              </p>
              {followUp !== null ? (
                <p
                 
                  aria-live="polite"
                  className="mt-8 text-[clamp(1.5rem,3.5vw,3rem)] font-semibold text-accent"
                >
                  {followUps[followUp % followUps.length]}
                </p>
              ) : null}
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFollowUp((current) => (current === null ? 0 : current + 1))}
                  className={secondaryButton}
                >
                  {followUp === null ? "Show a follow-up" : "Another follow-up"}
                </button>
                {vocabulary.length ? (
                  <button type="button" onClick={() => setShowWords((shown) => !shown)} aria-pressed={showWords} className={secondaryButton}>
                    {showWords ? "Hide vocabulary" : "Show vocabulary"}
                  </button>
                ) : null}
              </div>
              {showWords ? (
                <ul className="mt-6 flex flex-wrap justify-center gap-2">
                  {vocabulary.map((word, index) => (
                    <li key={`${word}-${index}`} className="rounded-lg bg-ink-soft px-3 py-1.5 text-lg font-medium text-ink">
                      {word}
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : null}

          {slide.type === "vocabulary" ? (
            <>
              <h2 className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold text-text">
                Use these words in your answers
              </h2>
              <ul className="mt-8 flex flex-wrap justify-center gap-4">
                {slide.words.map((word, index) => (
                  <li
                    key={`${word}-${index}`}
                    className="rounded-xl border border-line bg-ink-soft px-6 py-3 text-[clamp(1.5rem,4vw,3.5rem)] font-semibold text-ink"
                  >
                    {word}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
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
            className="btn btn-primary px-6"
          >
            {isLast ? "Done" : isFirst ? "Start" : "Next"}
          </button>
        </div>
      </div>

      {showOverview ? (
        <div className="absolute inset-0 overflow-y-auto bg-surface p-6" role="dialog" aria-label="All questions">
          <div className="mx-auto max-w-3xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold">All questions</h2>
              <button type="button" onClick={() => setShowOverview(false)} className={secondaryButton}>
                Back to the lesson
              </button>
            </div>
            <ol className="divide-y divide-line">
              {slides.map((item, index) =>
                item.type === "question" ? (
                  <li key={index}>
                    <button
                      type="button"
                      onClick={() => {
                        goTo(index);
                        setShowOverview(false);
                      }}
                      aria-current={index === activeIndex ? "step" : undefined}
                      className="flex w-full cursor-pointer gap-3 px-2 py-3 text-left text-lg hover:bg-ink-soft aria-[current=step]:font-bold"
                    >
                      <span className="w-8 shrink-0 text-muted tabular-nums">{item.questionNumber}</span>
                      {item.text}
                    </button>
                  </li>
                ) : null
              )}
            </ol>
          </div>
        </div>
      ) : null}

      {showQr ? (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-surface p-6 text-center"
          role="dialog"
          aria-label="Vocabulary QR code"
        >
          <h2 className="text-2xl font-bold text-ink md:text-4xl">Scan for the vocabulary</h2>
          <QRCodeSVG value={wordsUrl} marginSize={4} className="h-[min(60vh,80vw)] w-[min(60vh,80vw)]" />
          <p className="max-w-full text-sm break-all text-muted">{wordsUrl}</p>
          <button type="button" onClick={() => setShowQr(false)} className={secondaryButton}>
            Back to the lesson
          </button>
        </div>
      ) : null}
    </div>
  );
}
