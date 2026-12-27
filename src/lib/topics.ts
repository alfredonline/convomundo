// The only module that reads the database.
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { TopicModel } from "@/lib/topic-model";
import type { Topic } from "@/lib/types";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const strings = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim() !== "") : [];

const date = (value: unknown) =>
  value instanceof Date ? value.toISOString() : typeof value === "string" ? value : undefined;

const optional = (value: unknown) => (typeof value === "string" && value ? value : undefined);

function serializeTopic(doc: Record<string, unknown>): Topic {
  return {
    _id: String(doc._id ?? ""),
    title: String(doc.title ?? ""),
    language: optional(doc.language),
    summary: optional(doc.summary),
    questions: strings(doc.questions),
    vocabulary: strings(doc.vocabulary),
    images: strings(doc.images),
    exampleSentences: strings(doc.exampleSentences),
    collocations: strings(doc.collocations),
    createdAt: date(doc.createdAt),
    updatedAt: date(doc.updatedAt),
    slug: optional(doc.slug),
    category: optional(doc.category),
  };
}

export async function getTopics(language?: string) {
  await connectToDatabase();

  const filter: Record<string, unknown> = { draft: { $ne: true } };

  if (language?.trim()) {
    filter.language = { $regex: new RegExp(`^${escapeRegex(language.trim())}$`, "i") };
  }

  const topics = await TopicModel.find(filter).sort({ createdAt: -1 }).lean();
  return topics.map((topic) => serializeTopic(topic as unknown as Record<string, unknown>));
}

export async function getTopicById(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectToDatabase();
  const topic = await TopicModel.findOne({ _id: id, draft: { $ne: true } }).lean();

  return topic ? serializeTopic(topic as unknown as Record<string, unknown>) : null;
}

export async function getLanguages() {
  await connectToDatabase();
  const languages = await TopicModel.distinct("language", { draft: { $ne: true } });
  return languages.sort((a, b) => a.localeCompare(b));
}
