import { redirectLegacyTopic } from "@/lib/legacy";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return redirectLegacyTopic(request, (await context.params).id, "/words");
}
