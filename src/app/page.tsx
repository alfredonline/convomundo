import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuestionOfTheDay, type PoolQuestion } from "@/components/home/question-of-the-day";
import { TopicGrid } from "@/components/topics/topic-card";
import { JsonLd } from "@/components/ui/json-ld";
import { PHOTOS } from "@/data/photos";
import { categoriesIn, getLibrary, levelsIn } from "@/lib/catalog";
import { SITE_BASE_URL, SITE_NAME } from "@/lib/constants";
import { levelPath } from "@/lib/levels";
import { pageMetadata } from "@/lib/seo";
import { dayNumber, plural } from "@/lib/text";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "English Conversation Questions and Speaking Activities | ConvoMundo",
  description:
    "Free English conversation questions by topic and level, with a random question generator and classroom tools for learners, teachers and tutors.",
  path: "/",
});

const FEATURED = ["travel", "technology", "books", "environment"];

export default async function HomePage() {
  const library = await getLibrary();
  const categories = categoriesIn(library);
  const levels = levelsIn(library);
  const featured = [
    ...FEATURED.flatMap((slug) => library.filter((topic) => topic.slug === slug)),
    ...library.filter((topic) => !FEATURED.includes(topic.slug)),
  ].slice(0, 4);

  // A different starting question each day, drawn from the levels most people can join in with.
  const eligible = library.flatMap((topic) =>
    topic.questions
      .filter((question) => question.level === "A2" || question.level === "B1")
      .map((question) => ({ text: question.text, topic: topic.title, slug: topic.slug }))
  );
  const day = dayNumber();
  // A prime step jumps between topics rather than walking down one.
  const pool: PoolQuestion[] = eligible.length
    ? Array.from({ length: Math.min(20, eligible.length) }, (_, i) => eligible[(day * 37 + i * 41) % eligible.length])
    : [];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${SITE_BASE_URL}/`,
          inLanguage: "en-GB",
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_BASE_URL}/topics?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />

      <section className="page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:py-20">
        <div>
          <h1 className="title-hero">Good conversations start with a question.</h1>
          <p className="mt-6 max-w-lg text-lg text-muted sm:text-xl">
            Explore English conversation questions for every level, topic and classroom.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/topics" className="btn btn-primary min-h-13 px-6">
              Explore questions
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link href="/question-generator?draw=1" className="btn btn-secondary min-h-13 px-6">
              Get a random question
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-[1.15fr_1fr] gap-3 sm:gap-4">
          <div className="relative min-h-56 overflow-hidden rounded-2xl bg-peach">
            <Image src={PHOTOS.cafe.src} alt={PHOTOS.cafe.alt} fill preload sizes="(min-width: 1024px) 22rem, 55vw" className="object-cover" />
          </div>
          <div className="grid gap-3 sm:gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-blue">
              <Image src={PHOTOS.terrace.src} alt={PHOTOS.terrace.alt} fill loading="eager" sizes="(min-width: 1024px) 19rem, 45vw" className="object-cover" />
            </div>
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-teal">
              <Image src={PHOTOS.friends.src} alt={PHOTOS.friends.alt} fill loading="eager" sizes="(min-width: 1024px) 19rem, 45vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="topics-heading" className="bg-soft py-16 sm:py-20">
        <div className="page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="topics-heading" className="title-section">
              Find something to talk about.
            </h2>
            <Link href="/topics" className="link">
              All {library.length} topics
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={category.href}
                  className={`group flex h-full min-h-32 flex-col justify-between gap-4 rounded-2xl p-5 ${category.tint}`}
                >
                  <h3 className="text-xl font-bold sm:text-2xl">{category.name}</h3>
                  <span className="flex items-center justify-between text-sm font-semibold text-ink">
                    {plural(category.questionCount, "question")}
                    <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <TopicGrid topics={featured} />
          </div>
        </div>
      </section>

      <section aria-labelledby="levels-heading" className="page py-16 sm:py-20">
        <h2 id="levels-heading" className="title-section mb-8">
          Choose your English level
        </h2>
        <ul className="grid grid-cols-2 border-t border-l border-line sm:grid-cols-3 lg:grid-cols-6">
          {levels.map((level) => {
            const body = (
              <>
                <span className="block font-display text-4xl font-extrabold">{level.code}</span>
                <span className="mt-1 block text-sm font-semibold">{level.name}</span>
                <span className="block text-sm text-muted">
                  {level.available ? plural(level.count, "question") : "Coming later"}
                </span>
              </>
            );
            return (
              <li key={level.code} className="border-r border-b border-line">
                {level.available ? (
                  <Link href={levelPath(level.code)} className="block h-full p-5 transition-colors hover:bg-accent-soft">
                    {body}
                  </Link>
                ) : (
                  <div className="h-full p-5 text-muted">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {pool.length ? (
        <section aria-label="Question of the day" className="bg-blue py-16 sm:py-24">
          <div className="page">
            <QuestionOfTheDay pool={pool} />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="teachers-heading" className="page grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-yellow">
          <Image src={PHOTOS.study.src} alt={PHOTOS.study.alt} fill sizes="(min-width: 1024px) 38rem, 100vw" className="object-cover" />
        </div>
        <div>
          <h2 id="teachers-heading" className="title-section">
            Ready for your next class.
          </h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {[
              ["Conversation mode", "One question at a time on your screen or projector.", "/question-generator"],
              ["Lesson builder", "Choose questions, put them in order and share the link.", "/teachers#lesson-builder"],
              ["Printable sheets and speaking cards", "Print any topic or your own selection.", "/teachers#printing"],
              ["Random question generator", "Mix topics and levels for warm-ups.", "/question-generator?draw=1"],
            ].map(([name, text, href]) => (
              <li key={name}>
                <Link href={href} className="group flex items-center justify-between gap-4 py-4">
                  <span>
                    <span className="block text-lg font-bold group-hover:text-accent">{name}</span>
                    <span className="block text-muted">{text}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
