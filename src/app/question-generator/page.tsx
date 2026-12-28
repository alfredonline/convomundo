import { QuestionGenerator } from "@/components/tools/question-generator";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getLibrary, levelsIn } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

type Props = { searchParams: Promise<{ topic?: string; level?: string; draw?: string }> };

export const metadata = pageMetadata({
  title: "Random English Conversation Question Generator",
  description: "Get a random English conversation question by topic and level, or show questions one at a time in class.",
  path: "/question-generator",
});

export default async function QuestionGeneratorPage({ searchParams }: Props) {
  const params = await searchParams;
  const library = await getLibrary();
  const topics = [...library]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(({ slug, title, questions }) => ({
      slug,
      title,
      questions: questions.map(({ text, level, followUps }) => ({ text, level, followUps })),
    }));
  const levels = levelsIn(library)
    .filter((level) => level.count)
    .map((level) => level.code);
  const level = String(params.level ?? "").toUpperCase();

  return (
    <div className="page pb-20">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Question generator", path: "/question-generator" },
        ]}
      />
      <h1 className="title-page mb-8">Random question generator</h1>
      <QuestionGenerator
        key={`${params.topic}|${level}`}
        topics={topics}
        levels={levels}
        initialTopic={topics.some((t) => t.slug === params.topic) ? params.topic! : ""}
        initialLevel={levels.some((code) => code === level) ? level : ""}
        drawOnArrival={params.draw === "1"}
      />
    </div>
  );
}
