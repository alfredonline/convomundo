"use client";

import { useForm, ValidationError } from "@formspree/react";
import Link from "next/link";
import { FORMSPREE_FORM_ID } from "@/lib/constants";

export function HelpForm() {
  const [state, handleSubmit] = useForm(FORMSPREE_FORM_ID);

  if (state.succeeded) {
    return (
      <div className="rounded-lg border border-line bg-canvas p-6 text-center">
        <p className="font-semibold text-ink">Thanks for your suggestion!</p>
        <p className="mt-2 text-sm text-muted">
          We&apos;ll review your topic or question idea and get back to you.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="help-form-email" className="mb-1.5 block text-sm font-semibold text-text">
          Email address
        </label>
        <input
          id="help-form-email"
          type="email"
          name="email"
          required
          placeholder="your@email.com"
          className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-ink placeholder:text-muted focus:border-transparent focus:ring-2 focus:ring-focus focus:outline-none"
        />
        <div className="mt-1 text-sm text-danger">
          <ValidationError prefix="Email" field="email" errors={state.errors} />
        </div>
      </div>

      <div>
        <label htmlFor="help-form-message" className="mb-1.5 block text-sm font-semibold text-text">
          Your topic or question idea
        </label>
        <textarea
          id="help-form-message"
          name="message"
          required
          rows={5}
          placeholder="E.g. a conversation topic you'd like to see on ConvoMundo, or specific questions you use in class that we could add..."
          className="min-h-[120px] w-full resize-y rounded-lg border border-line bg-white px-4 py-2.5 text-ink placeholder:text-muted focus:border-transparent focus:ring-2 focus:ring-focus focus:outline-none"
        />
        <div className="mt-1 text-sm text-danger">
          <ValidationError prefix="Message" field="message" errors={state.errors} />
        </div>
      </div>

      <p className="text-sm text-muted">
        We use these details to consider your suggestion and reply. See our{" "}
        <Link href="/privacy" className="link">
          privacy policy
        </Link>
        .
      </p>

      <button
        type="submit"
        disabled={state.submitting}
        className="inline-flex w-full items-center justify-center rounded-lg bg-ink px-5 py-3 font-semibold text-white transition-colors duration-200 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {state.submitting ? "Sending..." : "Send suggestion"}
      </button>
    </form>
  );
}
