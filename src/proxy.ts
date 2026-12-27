// Permanent redirects for the addresses that were public before the readable URLs.
import { NextResponse, type NextRequest } from "next/server";
import { languageByName } from "@/lib/languages";
import { directoryPath, hubPath } from "@/lib/paths";

export function proxy(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const language = searchParams.get("lang")?.trim();
  const search = searchParams.get("q")?.trim();
  if (!language && !search) return NextResponse.next();

  const code = language ? languageByName(language).code : undefined;
  let path = code ? (search ? directoryPath(code) : hubPath(code)) : "/topics";
  if (search) path += `?q=${encodeURIComponent(search)}`;
  return NextResponse.redirect(new URL(path, request.url), 308);
}

export const config = { matcher: "/" };
