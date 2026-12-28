import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getLibrary, levelsIn } from "@/lib/catalog";
import { levelPath } from "@/lib/levels";
import { pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "English Conversation Questions by Level",
  description: "Choose English conversation questions for your level, from simple A1 questions to advanced discussion.",
  path: "/levels",
});

export default async function LevelsPage() {
  const levels = levelsIn(await getLibrary());

  return (
    <div className="page pb-20">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Levels", path: "/levels" }]} />
      <h1 className="title-page">Choose your English level</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Levels are our estimate of how much language a good answer needs. They are not a formal CEFR assessment.
      </p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {levels.map((level) => {
          const row = (
            <div className="grid grid-cols-[5rem_1fr] items-center gap-4 py-6 sm:grid-cols-[8rem_1fr_10rem]">
              <span className={`rounded-xl py-3 text-center font-display text-3xl font-extrabold ${level.tint}`}>
                {level.code}
              </span>
              <div>
                <h2 className="text-xl font-bold group-hover:text-accent">{level.name}</h2>
                <p className="text-muted">{level.about}</p>
              </div>
              <span className="col-start-2 text-sm font-semibold sm:col-start-3 sm:text-right">
                {level.available ? plural(level.count, "question") : "Coming later"}
              </span>
            </div>
          );
          return (
            <li key={level.code}>
              {level.available ? (
                <Link href={levelPath(level.code)} className="group block">
                  {row}
                </Link>
              ) : (
                row
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
