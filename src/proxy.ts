// Addresses that were public before the site became English only. Each goes to its new page in
// one step, or answers 410 when there is no equivalent.
import { NextResponse, type NextRequest } from "next/server";
import { gone } from "@/lib/gone";

const OLD_CATEGORIES: Record<string, string> = {
  "everyday-life": "/categories/daily-life",
  "travel-and-culture": "/categories/travel-and-culture",
  "work-and-education": "/topics",
  "science-and-technology": "/categories/technology",
  entertainment: "/categories/hobbies-and-interests",
  "nature-and-society": "/categories/environment",
};

export function proxy(request: NextRequest) {
  const { pathname, searchParams, search } = request.nextUrl;
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url), 308);

  if (pathname === "/") {
    const language = searchParams.get("lang")?.trim().toLowerCase();
    const term = searchParams.get("q")?.trim();
    if (!language && !term) return NextResponse.next();
    if (language && language !== "english") return gone();
    return to(term ? `/topics?q=${encodeURIComponent(term)}` : "/topics");
  }

  if (/^\/(es|fr|it|zh)(\/|$)/.test(pathname) || pathname === "/languages") return gone();

  if (pathname === "/teaching-tools") return to("/teachers");
  if (pathname === "/teaching-tools/question-generator") return to(`/question-generator${search}`);

  if (pathname === "/en" || pathname === "/en/conversation-topics") return to(`/topics${search}`);
  const topic = pathname.match(/^\/en\/conversation-topics\/([^/]+)(\/words)?$/);
  if (topic) return to(`/topics/${topic[1]}${topic[2] ?? ""}${search}`);
  const category = pathname.match(/^\/en\/categories\/([^/]+)$/);
  if (category && OLD_CATEGORIES[category[1]]) return to(OLD_CATEGORIES[category[1]]);

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/languages", "/teaching-tools/:path*", "/en/:path*", "/en", "/es/:path*", "/fr/:path*", "/it/:path*", "/zh/:path*", "/es", "/fr", "/it", "/zh"],
};
