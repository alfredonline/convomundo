// Turns the database questions plus the files in content/ into what the pages show.
import type { Level } from "./levels";

export type Kind = "experience" | "preference" | "hypothetical" | "discussion";

export const KINDS: { kind: Kind; name: string }[] = [
  { kind: "preference", name: "Preferences" },
  { kind: "experience", name: "Personal experiences" },
  { kind: "discussion", name: "Discussion and debate" },
  { kind: "hypothetical", name: "Hypothetical situations" },
];

export interface Question {
  id: string;
  text: string;
  level?: Level;
  kind: Kind;
  followUps?: string[];
}

export interface DraftQuestion {
  topic: string;
  level: Level;
  text: string;
  status: "draft" | "published";
  followUps?: string[];
  subtopic?: string;
  vocabulary?: string[];
  purpose?: string;
  grammar?: string;
  audience?: string;
  modelResponse?: string;
}

/** A short, stable code for a question, taken from its original wording. */
export function questionCode(text: string) {
  let hash = 2166136261;
  for (const character of text.trim()) {
    hash ^= character.codePointAt(0)!;
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return (hash % 60466176).toString(36).padStart(5, "0");
}

export function kindOf(text: string): Kind {
  if (/^if you/i.test(text)) return "hypothetical";
  if (/^(have you|share |can you (share|describe)|how often|when do you)/i.test(text)) return "experience";
  if (/favou?rite|\bprefer\b|^do you (like|enjoy)|^what (type|genre|sports?|languages?|city|colours?|food)\b.*\byou\b/i.test(text))
    return "preference";
  return "discussion";
}
