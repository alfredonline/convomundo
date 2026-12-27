import { QuestionGenerator } from "@/components/tools/question-generator";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getTopicIndex, languagesIn } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Random Conversation Question Generator",
  description:
    "Pick a language and topics, then draw random conversation questions for speaking practice or show them in presentation mode.",
  path: "/teaching-tools/question-generator",
});

export default async function QuestionGeneratorPage() {
  const index = await getTopicIndex();
  const languages = languagesIn(index).map(({ code, name, htmlLang }) => ({
    code,
    name,
    htmlLang,
    topics: index
      .filter((topic) => topic.languageCode === code)
      .sort((a, b) => a.title.localeCompare(b.title))
      .map(({ id, title, path, questionCount }) => ({ id, title, path, questionCount })),
  }));

  return (
    <div className="page">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Teaching tools", path: "/teaching-tools" },
          { name: "Question generator", path: "/teaching-tools/question-generator" },
        ]}
      />
      <h1 className="text-3xl font-extrabold sm:text-4xl">Random conversation question generator</h1>
      <p className="mt-3 mb-8 max-w-2xl text-muted">
        Choose a language and one or more topics. Questions come from the ConvoMundo library and do not repeat until
        you have seen them all.
      </p>
      <QuestionGenerator languages={languages} />
    </div>
  );
}
