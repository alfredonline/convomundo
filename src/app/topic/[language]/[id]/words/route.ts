import { redirectLegacyTopic } from "@/lib/legacy";

export async function GET(request: Request, context: { params: Promise<{ language: string; id: string }> }) {
  const { language, id } = await context.params;
  return redirectLegacyTopic(request, language, id, "/words");
}
