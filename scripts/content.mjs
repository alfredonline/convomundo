// Quality checks, a review sheet and publishing for content/. See content/README.md.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { TOPIC_REGISTRY } from "../src/data/topic-registry.ts";
import { questionCode } from "../src/lib/questions.ts";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const root = new URL("../content/", import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), "utf8"));
const draftFiles = () => readdirSync(new URL("drafts/", root)).filter((name) => name.endsWith(".json"));
const drafts = () => draftFiles().flatMap((file) => read(`drafts/${file}`).items.map((item) => ({ ...item, file })));

const words = (text) => new Set(text.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean));
const similarity = (a, b) => {
  const shared = [...a].filter((word) => b.has(word)).length;
  return shared / (a.size + b.size - shared);
};

export function checkDrafts(items, topics) {
  const problems = [];
  const seen = [];
  for (const item of items) {
    const where = `${item.file ?? "draft"}: "${item.text}"`;
    if (!topics.includes(item.topic)) problems.push(`${where}: unknown topic "${item.topic}"`);
    if (!LEVELS.includes(item.level)) problems.push(`${where}: unknown level "${item.level}"`);
    if (!["draft", "published"].includes(item.status)) problems.push(`${where}: status must be draft or published`);
    if (!item.text?.trim().match(/[?.]$/)) problems.push(`${where}: should end with ? or .`);
    if (item.text?.includes("—")) problems.push(`${where}: remove the em dash`);
    const count = item.text?.split(/\s+/).length ?? 0;
    if ((item.level === "A1" && count > 12) || count > 35) problems.push(`${where}: too long for ${item.level} (${count} words)`);
    const set = words(item.text ?? "");
    for (const other of seen) {
      if (similarity(set, other.set) >= 0.75) problems.push(`${where}: very close to "${other.text}"`);
    }
    seen.push({ set, text: item.text });
  }
  return problems;
}

const [command, argument] = process.argv.slice(2);

if (command === "check") {
  const slugs = Object.entries(TOPIC_REGISTRY).filter(([id]) => id.startsWith("652")).map(([, entry]) => entry.slug);
  const problems = checkDrafts(drafts(), slugs);
  console.log(problems.length ? problems.join("\n") : "No problems found.");
  console.log(`${drafts().length} new questions, ${drafts().filter((d) => d.status === "published").length} published.`);
  process.exitCode = problems.length ? 1 : 0;
} else if (command === "review") {
  const rows = drafts()
    .sort((a, b) => a.level.localeCompare(b.level) || a.topic.localeCompare(b.topic))
    .map((d) => `| ${d.level} | ${d.topic} | ${d.text} | ${d.status} |`);
  const topicText = Object.entries(read("topics.json")).map(([slug, text]) =>
    [`### ${slug}`, text.intro, text.vocabulary && `**Vocabulary:** ${text.vocabulary.join(", ")}`, text.exampleSentences?.map((line) => `- ${line}`).join("\n")]
      .filter(Boolean)
      .join("\n\n")
  );
  writeFileSync(new URL("REVIEW.md", root), `# New questions for review\n\n| Level | Topic | Question | Status |\n|---|---|---|---|\n${rows.join("\n")}\n\n## Topic introductions, vocabulary and examples\n\n${topicText.join("\n\n")}\n`);
  console.log("Wrote content/REVIEW.md");
} else if (command === "publish") {
  const name = argument?.split(/[\\/]/).pop();
  if (!draftFiles().includes(name)) {
    console.error(`Usage: npm run content:publish -- content/drafts/<file>. Files: ${draftFiles().join(", ")}`);
    process.exitCode = 1;
  } else {
    const data = read(`drafts/${name}`);
    for (const item of data.items) item.status = "published";
    writeFileSync(new URL(`drafts/${name}`, root), `${JSON.stringify(data, null, 1)}\n`);
    console.log(`Published ${data.items.length} questions from ${name}. Commit and deploy to put them live.`);
  }
}
