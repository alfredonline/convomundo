import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PHOTOS } from "@/data/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "ESL Classroom Discussion Activities for Teachers",
  description:
    "Free tools for English teachers and tutors: conversation mode, question sets with shareable links, printable sheets and speaking cards.",
  path: "/teachers",
});

const tools = [
  {
    id: "conversation-mode",
    name: "Conversation mode",
    text: "Show one question at a time on a projector or a shared screen. Use the arrow keys or a presentation clicker, add a speaking timer and ask follow-up questions.",
    href: "/question-generator",
    action: "Choose questions",
  },
  {
    id: "lesson-builder",
    name: "Lesson builder",
    text: "Tick questions on any topic page, put them in order and copy the link. Your students open the same set, with no account.",
    href: "/topics",
    action: "Pick a topic",
  },
  {
    id: "printing",
    name: "Printable sheets and speaking cards",
    text: "Print a whole topic, one level of it, or your own set. Choose a numbered sheet with vocabulary, or cards to cut out.",
    href: "/topics",
    action: "Find something to print",
  },
  {
    id: "generator",
    name: "Random question generator",
    text: "Mix every topic, or narrow it to one topic and level. Useful for warm-ups and spare minutes.",
    href: "/question-generator?draw=1",
    action: "Get a question",
  },
];

export default function TeachersPage() {
  return (
    <div className="page pb-20">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "For teachers", path: "/teachers" }]} />
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="title-page">Ready for your next class.</h1>
          <p className="mt-4 max-w-lg text-lg text-muted">
            Discussion questions and classroom activities for ESL teachers, private tutors and conversation clubs.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-yellow">
          <Image src={PHOTOS.study.src} alt={PHOTOS.study.alt} fill preload sizes="(min-width: 1024px) 38rem, 100vw" className="object-cover" />
        </div>
      </div>
      <div className="mt-16 divide-y divide-line border-y border-line">
        {tools.map((tool) => (
          <section key={tool.id} id={tool.id} className="grid gap-4 py-8 md:grid-cols-[18rem_1fr_auto] md:items-center md:gap-8">
            <h2 className="text-2xl font-extrabold">{tool.name}</h2>
            <p className="text-muted">{tool.text}</p>
            <Link href={tool.href} className="btn btn-secondary justify-self-start">
              {tool.action}
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
