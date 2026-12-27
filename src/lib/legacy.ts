import { NextResponse } from "next/server";
import { getTopicIndex } from "@/lib/catalog";

/** Old /topic/<Language>/<id> addresses go straight to the new one, keeping ?qs and ?set. */
export async function redirectLegacyTopic(request: Request, id: string, suffix = "") {
  const topic = (await getTopicIndex()).find((item) => item.id === id);
  if (!topic) return new NextResponse("Topic not found", { status: 404 });
  const { search } = new URL(request.url);
  return NextResponse.redirect(new URL(`${topic.path}${suffix}${search}`, request.url), 308);
}
