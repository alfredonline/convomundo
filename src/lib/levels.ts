export const LEVELS = [
  { code: "A1", name: "Beginner", about: "Short, simple questions about everyday things.", tint: "bg-teal" },
  { code: "A2", name: "Elementary", about: "Familiar topics, likes, routines and past experiences.", tint: "bg-teal" },
  { code: "B1", name: "Intermediate", about: "Experiences, opinions and reasons, with room to explain.", tint: "bg-yellow" },
  { code: "B2", name: "Upper intermediate", about: "Arguments, comparisons and wider issues.", tint: "bg-yellow" },
  { code: "C1", name: "Advanced", about: "Abstract questions that reward precise, developed answers.", tint: "bg-peach" },
  { code: "C2", name: "Proficient", about: "Nuanced questions with no easy answer.", tint: "bg-peach" },
] as const;

export type Level = (typeof LEVELS)[number]["code"];

/** A level gets its own page once it has this many published questions. */
export const LEVEL_MINIMUM = 10;

export const levelBySlug = (slug: string) => LEVELS.find((level) => level.code.toLowerCase() === slug);
export const levelPath = (code: Level) => `/levels/${code.toLowerCase()}`;
