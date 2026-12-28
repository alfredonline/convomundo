// A lesson is an ordered pick of a topic's questions, stored in the URL as ?qs=3.1.7
// (1-based positions), so it can be shared without accounts.

export function parseLesson(value: string | undefined, questionCount: number) {
  const picked = (value ?? "")
    .split(".")
    .map((part) => Number(part) - 1)
    .filter((index) => Number.isInteger(index) && index >= 0 && index < questionCount);
  return [...new Set(picked)];
}

export function serializeLesson(picked: number[]) {
  return picked.map((index) => index + 1).join(".");
}

export const FOLLOW_UPS = [
  "Why?",
  "Can you give an example?",
  "Has that always been true for you?",
  "Do you agree with your partner?",
  "What would change your mind?",
];
