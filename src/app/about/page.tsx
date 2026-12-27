import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: "What ConvoMundo is, who runs it and how to suggest a topic.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="page">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />
      <div className="max-w-2xl space-y-4">
        <h1 className="text-3xl font-extrabold sm:text-4xl">About ConvoMundo</h1>
        <p>
          ConvoMundo is a collection of conversation topics, discussion questions, vocabulary, example
          sentences and collocations for language teachers and learners, with tools for using them in class.
        </p>
        <p>It is published by AureyaTech Ltd.</p>
        <h2 className="pt-4 text-xl font-bold">Suggest a topic</h2>
        <p>
          Teachers can <Link href="/work-with-us" className="link">suggest a topic or question</Link> to add to the
          library.
        </p>
      </div>
    </div>
  );
}
