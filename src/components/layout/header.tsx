"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const ITEMS = [
  { label: "Topics", href: "/topics", match: /^\/(topics|categories)/ },
  { label: "Levels", href: "/levels", match: /^\/levels/ },
  { label: "Question generator", href: "/question-generator", match: /^\/question-generator/ },
  { label: "For teachers", href: "/teachers", match: /^\/teachers/ },
];

function SearchForm({ id, className }: { id: string; className: string }) {
  return (
    <form action="/topics" role="search" className={className}>
      <label htmlFor={id} className="sr-only">
        Search conversation topics
      </label>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
      <input id={id} type="search" name="q" placeholder="Search topics" className="field rounded-full pl-11" />
    </form>
  );
}

export function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Arriving on a new page closes the mobile menu.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setIsMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const links = (className: string) =>
    ITEMS.map((item) => {
      const active = item.match.test(pathname);
      return (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => setIsMenuOpen(false)}
            className={`${className} font-semibold hover:text-accent aria-[current=page]:text-accent`}
          >
            {item.label}
          </Link>
        </li>
      );
    });

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface print:hidden">
      <div className="page flex h-18 items-center gap-8">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight text-ink">
          Convo<span className="text-accent">Mundo</span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-7">{links("block py-3 text-[0.9375rem]")}</ul>
        </nav>

        <SearchForm id="header-search" className="relative ml-auto hidden w-64 md:block xl:w-80" />

        <button
          type="button"
          className="btn btn-secondary ml-auto px-3 md:ml-0 lg:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          <span className="sr-only">Menu</span>
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Main"
        className={`page max-h-[calc(100dvh-4.5rem)] overflow-y-auto pb-4 lg:hidden ${isMenuOpen ? "" : "hidden"}`}
      >
        <SearchForm id="menu-search" className="relative mb-3 md:hidden" />
        <ul className="divide-y divide-line">{links("block py-3 text-lg")}</ul>
      </nav>
    </header>
  );
}
