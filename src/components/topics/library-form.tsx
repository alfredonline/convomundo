"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

/**
 * A plain GET form that works without JavaScript. With it, a changed filter applies at once
 * and empty fields are left out of the address.
 */
export function LibraryForm({ action, children }: { action: string; children: ReactNode }) {
  const router = useRouter();

  return (
    <form
      action={action}
      role="search"
      aria-label="Filter topics"
      className="panel mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:flex lg:items-end"
      onChange={(event) => {
        const target = event.target as EventTarget;
        if (target instanceof HTMLSelectElement) event.currentTarget.requestSubmit();
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        new FormData(event.currentTarget).forEach((value, key) => {
          const text = String(value).trim();
          if (text && !(key === "sort" && text === "az") && !(key === "view" && text === "grid")) {
            params.set(key, text);
          }
        });
        const term = params.get("q");
        if (term) track("topic_search", { search_term: term.slice(0, 50) });
        const query = params.toString();
        router.push(query ? `${action}?${query}` : action, { scroll: false });
      }}
    >
      {children}
    </form>
  );
}
