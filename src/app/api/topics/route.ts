import { NextResponse } from "next/server";
import { getTopics } from "@/lib/topics";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get("lang") ?? undefined;
    const topics = await getTopics(language);
    return NextResponse.json(topics);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
