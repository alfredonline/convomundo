import { NextResponse } from "next/server";
import { getLanguages } from "@/lib/topics";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const languages = await getLanguages();
    return NextResponse.json(languages);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
