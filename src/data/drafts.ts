// New question batches. See content/README.md.
import a1 from "../../content/drafts/2026-12-a1.json";
import c2 from "../../content/drafts/2026-12-c2.json";
import type { DraftQuestion } from "@/lib/questions";

export const DRAFTS = [...a1.items, ...c2.items] as DraftQuestion[];
