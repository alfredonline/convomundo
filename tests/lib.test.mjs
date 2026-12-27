import assert from "node:assert/strict";
import test from "node:test";
import { filterTopics, libraryHref, parseLibraryQuery } from "../src/lib/library.ts";
import { assignSlugs, slugify } from "../src/lib/slug.ts";
import { TOPIC_REGISTRY } from "../src/data/topic-registry.ts";
import { parseLesson, serializeLesson } from "../src/lib/lesson.ts";

test("slugify removes accents and apostrophes", () => {
  assert.equal(slugify("L'amitié à l’école"), "l-amitie-a-l-ecole");
});

test("slug collisions: the published slug stays, newcomers get a suffix", () => {
  const slugs = assignSlugs([
    { id: "aaaaaa000002", language: "English", title: "Pets" },
    { id: "aaaaaa000001", language: "English", title: "Old pets", fixed: "pets" },
    { id: "aaaaaa000003", language: "French", title: "Pets" },
  ]);
  assert.equal(slugs.get("aaaaaa000001"), "pets");
  assert.equal(slugs.get("aaaaaa000002"), "pets-000002");
  assert.equal(slugs.get("aaaaaa000003"), "pets");
});

test("every registry entry has a slug that needs no further cleaning", () => {
  for (const [id, entry] of Object.entries(TOPIC_REGISTRY)) assert.equal(slugify(entry.slug), entry.slug, id);
});

test("shared lesson links keep their format", () => {
  assert.deepEqual(parseLesson("3.1.7", 20), [2, 0, 6]);
  assert.equal(serializeLesson([2, 0, 6]), "3.1.7");
  assert.deepEqual(parseLesson("0.99.x.2.2", 20), [1]);
});

test("library filtering ignores accents and keeps defaults out of the URL", () => {
  const topics = [
    { title: "Città", teaser: "", languageCode: "it", category: "a" },
    { title: "Pets", teaser: "", languageCode: "en", category: "a" },
  ];
  assert.equal(filterTopics(topics, parseLibraryQuery({ q: "citta" })).length, 1);
  assert.equal(libraryHref("/topics", parseLibraryQuery({ sort: "az", page: "-3" })), "/topics");
});
