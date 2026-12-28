import Link from "next/link";
import { PHOTOS } from "@/data/photos";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: "What ConvoMundo is, who runs it and how to suggest a topic.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="page pb-20">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />
      <div className="max-w-2xl space-y-4">
        <h1 className="text-3xl font-extrabold sm:text-4xl">About ConvoMundo</h1>
        <p>
          ConvoMundo is a library of English conversation questions and speaking activities for learners, teachers,
          tutors and conversation clubs.
        </p>
        <p>
          Each question has an approximate level from A1 to C2, based on how much language a good answer needs. These
          levels are our own estimate and are not a formal CEFR assessment.
        </p>
        <p>It is published by AureyaTech Ltd.</p>
        <h2 className="pt-4 text-xl font-bold">Suggest a topic</h2>
        <p>
          Teachers can <Link href="/work-with-us" className="link">suggest a topic or question</Link> to add to the
          library.
        </p>
        <h2 className="pt-4 text-xl font-bold">Photographs</h2>
        <p>
          From Unsplash, by{" "}
          {Object.values(PHOTOS).map((photo, index, all) => (
            <span key={photo.profile}>
              <a href={photo.profile} target="_blank" rel="noopener" className="link">
                {photo.by}
              </a>
              {index < all.length - 2 ? ", " : index === all.length - 2 ? " and " : "."}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
