import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getTopicIndex, languagesIn } from "@/lib/catalog";
import { LANGUAGE_IMAGES } from "@/lib/constants";
import { hubPath } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { plural } from "@/lib/text";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Languages",
  description: "Choose a language to find its conversation topics, discussion questions and vocabulary.",
  path: "/languages",
});

export default async function LanguagesPage() {
  const languages = languagesIn(await getTopicIndex());

  return (
    <div className="page">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Languages", path: "/languages" }]} />
      <h1 className="mb-6 text-3xl font-extrabold sm:text-4xl">Languages</h1>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {languages.map((language, position) => (
          <li key={language.code}>
            <Link href={hubPath(language.code)} className="panel block overflow-hidden transition-colors hover:border-ink">
              <div className="relative aspect-[16/9] bg-ink-soft">
                {LANGUAGE_IMAGES[language.name] ? (
                  <Image
                    src={LANGUAGE_IMAGES[language.name]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    loading={position < 3 ? "eager" : "lazy"}
                    className="object-cover saturate-[0.85]"
                  />
                ) : null}
              </div>
              <div className="p-5">
                <h2 className="text-xl font-bold">
                  {language.name}
                  {language.nativeName !== language.name ? (
                    <span lang={language.htmlLang} className="ml-2 text-base font-medium text-muted">
                      {language.nativeName}
                    </span>
                  ) : null}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {plural(language.topicCount, "topic")} · {plural(language.questionCount, "question")}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
