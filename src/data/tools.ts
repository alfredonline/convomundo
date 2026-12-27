import { ListChecks, Presentation, Printer, Shuffle } from "lucide-react";

export const tools = [
  {
    icon: Presentation,
    name: "Classroom mode",
    text: "Show one question at a time in large type, with a speaking timer and follow-up prompts.",
    href: "/teaching-tools#classroom-mode",
  },
  {
    icon: ListChecks,
    name: "Lesson builder",
    text: "Pick and reorder questions, then share the lesson as a link. No account needed.",
    href: "/teaching-tools#lesson-builder",
  },
  {
    icon: Printer,
    name: "Printable questions",
    text: "Print a clean handout of a whole topic or just the questions you chose.",
    href: "/teaching-tools#printing",
  },
  {
    icon: Shuffle,
    name: "Question generator",
    text: "Draw random questions from any mix of topics in one language.",
    href: "/teaching-tools/question-generator",
  },
];
