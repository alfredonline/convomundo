"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Without clipboard permission the question can still be selected by hand.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-ink-soft hover:text-ink print:hidden"
      aria-label={`Copy question: ${text}`}
    >
      {copied ? <Check aria-hidden className="size-4 text-success" /> : <Copy aria-hidden className="size-4" />}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
