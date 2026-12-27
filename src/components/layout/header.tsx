"use client";

import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { directoryPath, hubPath } from "@/lib/paths";

type NavLanguage = { code: string; name: string };
type NavItem = { label: string; href: string; active: (path: string) => boolean; children?: { label: string; href: string }[] };

function navItems(languages: NavLanguage[]): NavItem[] {
  const codes = languages.map((language) => language.code);
  return [
    {
      label: "Conversation topics",
      href: "/topics",
      active: (path) => path === "/topics" || /^\/[^/]+\/(conversation-topics|categories)/.test(path),
      children: languages.length
        ? [
            { label: "All topics", href: "/topics" },
            ...languages.map((language) => ({ label: `${language.name} topics`, href: directoryPath(language.code) })),
          ]
        : undefined,
    },
    {
      label: "Languages",
      href: "/languages",
      active: (path) => path === "/languages" || codes.includes(path.slice(1)),
      children: languages.length
        ? [
            { label: "All languages", href: "/languages" },
            ...languages.map((language) => ({ label: language.name, href: hubPath(language.code) })),
          ]
        : undefined,
    },
    {
      label: "Teaching tools",
      href: "/teaching-tools",
      active: (path) => path.startsWith("/teaching-tools"),
      children: [
        { label: "All teaching tools", href: "/teaching-tools" },
        { label: "Question generator", href: "/teaching-tools/question-generator" },
      ],
    },
    { label: "About", href: "/about", active: (path) => path === "/about" },
  ];
}

export function Header({ languages }: { languages: NavLanguage[] }) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const items = navItems(languages);

  const closeDropdowns = (except?: Node) => {
    navRef.current?.querySelectorAll("details[open]").forEach((details) => {
      if (!except || !details.contains(except)) details.removeAttribute("open");
    });
  };

  // Arriving on a new page closes the mobile menu.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    closeDropdowns();
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closeDropdowns();
      setIsMenuOpen(false);
    };
    const onPointer = (event: PointerEvent) => closeDropdowns(event.target as Node);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  const linkClass = (active: boolean) =>
    `rounded-lg px-3 py-2 text-[0.9375rem] font-semibold transition-colors hover:bg-ink-soft ${
      active ? "text-accent" : "text-ink"
    }`;

  const searchForm = (className: string, id: string) => (
    <form action="/topics" role="search" className={className}>
      <label htmlFor={id} className="sr-only">
        Search conversation topics
      </label>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input id={id} type="search" name="q" placeholder="Search topics" className="field pl-9" />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface print:hidden">
      <div className="page flex h-16 items-center gap-4">
        <Link href="/" className="font-display text-xl font-extrabold tracking-tight text-ink">
          Convo<span className="text-accent">Mundo</span>
        </Link>

        <nav ref={navRef} aria-label="Main" className="hidden items-center lg:flex">
          {items.map((item) =>
            item.children ? (
              <details key={item.label} name="main-nav" className="group relative">
                <summary className={`${linkClass(item.active(pathname))} flex list-none items-center gap-1`}>
                  {item.label}
                  <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
                </summary>
                <ul className="panel absolute top-full left-0 mt-2 w-64 p-2 shadow-lg">
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        aria-current={pathname === child.href ? "page" : undefined}
                        onClick={() => closeDropdowns()}
                        className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-ink-soft aria-[current=page]:text-accent"
                      >
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active(pathname) ? "page" : undefined}
                className={linkClass(item.active(pathname))}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        {searchForm("relative ml-auto hidden w-56 md:block xl:w-72", "header-search")}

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
        className={`page max-h-[calc(100dvh-4rem)] overflow-y-auto pb-4 lg:hidden ${isMenuOpen ? "" : "hidden"}`}
      >
        {searchForm("relative mb-3 md:hidden", "menu-search")}
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.label} className="py-2">
              <Link
                href={item.href}
                aria-current={item.active(pathname) ? "page" : undefined}
                onClick={() => setIsMenuOpen(false)}
                className={`block ${linkClass(item.active(pathname))}`}
              >
                {item.label}
              </Link>
              {item.children ? (
                <ul className="flex flex-wrap gap-x-1 pl-3">
                  {item.children.slice(1).map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        onClick={() => setIsMenuOpen(false)}
                        className="block rounded-lg px-2 py-2 text-sm text-muted hover:text-accent"
                      >
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
          <li className="py-2">
            <Link href="/work-with-us" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-sm text-muted">
              Suggest a topic
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
