import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { TOPIC_REGISTRY } from "../src/data/topic-registry.ts";
import { parseLesson, serializeLesson } from "../src/lib/lesson.ts";
import { filterTopics, parseLibraryQuery } from "../src/lib/library.ts";
import { kindOf, questionCode } from "../src/lib/questions.ts";
import { assignSlugs, slugify } from "../src/lib/slug.ts";
import { toBritish } from "../src/lib/spelling.ts";

const levels = JSON.parse(readFileSync(new URL("../content/levels.json", import.meta.url), "utf8"));

test("slugs: the published one stays, newcomers get a suffix", () => {
  const slugs = assignSlugs([
    { id: "aaaaaa000002", language: "en", title: "Pets" },
    { id: "aaaaaa000001", language: "en", title: "Old pets", fixed: "pets" },
  ]);
  assert.equal(slugs.get("aaaaaa000001"), "pets");
  assert.equal(slugs.get("aaaaaa000002"), "pets-000002");
  for (const [id, entry] of Object.entries(TOPIC_REGISTRY)) assert.equal(slugify(entry.slug), entry.slug, id);
});

test("shared lesson links keep their format", () => {
  assert.deepEqual(parseLesson("3.1.7", 20), [2, 0, 6]);
  assert.equal(serializeLesson([2, 0, 6]), "3.1.7");
});

test("question codes match the level file", () => {
  assert.equal(questionCode("What's the weather like today?"), "gjn9p");
  assert.equal(levels["6529a22b67b4a963832c4a06"].gjn9p, "A1");
  const all = Object.values(levels).flatMap((topic) => Object.values(topic));
  assert.equal(all.length, 400);
  assert.ok(all.every((level) => /^(A1|A2|B1|B2|C1)$/.test(level)));
});

test("American spelling is shown as British", () => {
  assert.equal(toBritish("Favorite movie theater? Traveled on vacation?"), "Favourite cinema? Travelled on holiday?");
  assert.equal(toBritish("Organizations prioritize color."), "Organisations prioritise colour.");
});

test("questions are grouped by their form", () => {
  assert.equal(kindOf("If you could visit one place, where?"), "hypothetical");
  assert.equal(kindOf("Have you ever been abroad?"), "experience");
  assert.equal(kindOf("Do you prefer trains?"), "preference");
  assert.equal(kindOf("What role does travel play in society?"), "discussion");
});

test("topic filters combine", () => {
  const topics = [
    { title: "Pets", teaser: "", category: "daily-life", levels: { A1: 2 } },
    { title: "Art", teaser: "", category: "hobbies-and-interests", levels: { B2: 4 } },
  ];
  assert.equal(filterTopics(topics, parseLibraryQuery({ level: "a1" })).length, 1);
  assert.equal(filterTopics(topics, parseLibraryQuery({ level: "a1", category: "hobbies-and-interests" })).length, 0);
});

test("topic text: every entry names an English topic and reads as plain sentences", () => {
  const entries = JSON.parse(readFileSync(new URL("../content/topics.json", import.meta.url), "utf8"));
  const slugs = Object.entries(TOPIC_REGISTRY).filter(([id]) => id.startsWith("652")).map(([, topic]) => topic.slug);
  assert.deepEqual(Object.keys(entries).sort(), slugs.sort());
  for (const { intro, vocabulary = [], exampleSentences = [] } of Object.values(entries)) {
    assert.match(intro, /^Talk about [^—]+\.$/);
    assert.equal(new Set(vocabulary).size, vocabulary.length);
    assert.equal(new Set(exampleSentences).size, exampleSentences.length);
  }
});
