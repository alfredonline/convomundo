import { NextResponse } from "next/server";
import { getTopics } from "@/lib/topics";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const language = new URL(request.url).searchParams.get("lang");
  if (language && language.toLowerCase() !== "english") return NextResponse.json([]);
  try {
    return NextResponse.json(await getTopics("English"));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
