"use client";

import { useEffect, useState } from "react";

const DURATIONS = [60, 120, 180];

function format(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function SpeakingTimer() {
  const [duration, setDuration] = useState(DURATIONS[0]);
  const [remaining, setRemaining] = useState(DURATIONS[0]);
  const [endsAt, setEndsAt] = useState<number | null>(null);

  // Counting from the end time keeps the clock right when the browser slows timers down.
  useEffect(() => {
    if (endsAt === null) return;
    const interval = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setEndsAt(null);
    }, 200);
    return () => window.clearInterval(interval);
  }, [endsAt]);

  const reset = (seconds: number) => {
    setDuration(seconds);
    setRemaining(seconds);
    setEndsAt(null);
  };

  const toggle = () => {
    if (endsAt !== null) {
      setEndsAt(null);
      return;
    }
    const from = remaining || duration;
    setRemaining(from);
    setEndsAt(Date.now() + from * 1000);
  };

  const isOver = remaining === 0;
  const button = "rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-800 hover:bg-slate-50";

  return (
    <div className="order-first flex w-full items-center justify-center gap-2 lg:order-none lg:w-auto">
      <select
        aria-label="Timer length"
        value={duration}
        onChange={(event) => reset(Number(event.target.value))}
        className={button}
      >
        {DURATIONS.map((seconds) => (
          <option key={seconds} value={seconds}>
            {seconds / 60} min
          </option>
        ))}
      </select>
      <div
        role="timer"
        className={`min-w-24 rounded-lg px-3 py-1 text-center text-3xl font-bold tabular-nums ${
          isOver ? "bg-brand-orange-500 text-white" : "text-slate-900"
        }`}
      >
        {format(remaining)}
      </div>
      <button type="button" onClick={toggle} className={button}>
        {endsAt !== null ? "Pause" : "Start timer"}
      </button>
      <button type="button" onClick={() => reset(duration)} className={button}>
        Reset
      </button>
    </div>
  );
}
