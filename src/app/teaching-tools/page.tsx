import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Teaching Tools",
  description:
    "Classroom presentation mode, a lesson builder with shareable links, printable conversation questions and a random question generator.",
  path: "/teaching-tools",
});

const sections = [
  {
    id: "classroom-mode",
    name: "Classroom mode",
    text: "Open any topic and choose Classroom mode to show one question at a time in large type.",
    points: [
      "Move with the arrow keys or a presentation clicker",
      "Shuffle, or jump to any question from the overview",
      "Speaking timer and follow-up prompts",
      "A QR code that opens the vocabulary on students' phones",
    ],
    href: "/topics",
    action: "Choose a topic",
  },
  {
    id: "lesson-builder",
    name: "Lesson builder",
    text: "Tick the questions you want on a topic page and put them in your order.",
    points: ["Share the lesson as a link", "No account needed", "Teach or print only the questions you chose"],
    href: "/topics",
    action: "Build a lesson",
  },
  {
    id: "printing",
    name: "Printable conversation questions",
    text: "Print from any topic page to get a plain handout with the questions and vocabulary.",
    points: ["The whole topic, or just your lesson", "No menus, images or adverts on the page"],
    href: "/topics",
    action: "Find something to print",
  },
  {
    id: "generator",
    name: "Question generator",
    text: "Mix topics and draw questions at random, for warm-ups or practising on your own.",
    points: ["One language and as many topics as you like", "Show the draw in presentation mode"],
    href: "/teaching-tools/question-generator",
    action: "Open the generator",
  },
];

export default function TeachingToolsPage() {
  return (
    <div className="page">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Teaching tools", path: "/teaching-tools" }]} />
      <h1 className="mb-8 text-3xl font-extrabold sm:text-4xl">Teaching tools</h1>
      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="panel flex flex-col p-6">
            <h2 className="text-xl font-bold">{section.name}</h2>
            <p className="mt-2 text-muted">{section.text}</p>
            <ul className="mt-3 mb-5 list-disc space-y-1 pl-5">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <Link href={section.href} className="btn btn-secondary mt-auto self-start">
              {section.action}
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
