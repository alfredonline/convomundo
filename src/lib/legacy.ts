import { NextResponse } from "next/server";
import { getLibrary } from "@/lib/catalog";
import { gone } from "@/lib/gone";

/** Old /topic/<Language>/<id> addresses go straight to the new one, keeping ?qs and ?set. */
export async function redirectLegacyTopic(request: Request, language: string, id: string, suffix = "") {
  if (language.toLowerCase() !== "english") return gone();
  const topic = (await getLibrary()).find((item) => item.id === id);
  if (!topic) return new NextResponse("Topic not found", { status: 404 });
  const { search } = new URL(request.url);
  return NextResponse.redirect(new URL(`${topic.path}${suffix}${search}`, request.url), 308);
}
