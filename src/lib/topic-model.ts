import mongoose, { Model, Schema } from "mongoose";

export interface TopicDocument {
  language: string;
  title: string;
  questions: string[];
  vocabulary: string[];
  summary: string;
  images: string[];
  exampleSentences: string[];
  collocations: string[];
  /** Optional: a readable URL segment. Set once and do not change. */
  slug?: string;
  /** Optional: one of the slugs in lib/categories.ts */
  category?: string;
  /** Optional: unpublished topics are left out of the site. */
  draft?: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

const strings = { type: [String], default: [] };

const topicSchema = new Schema<TopicDocument>(
  {
    language: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    questions: strings,
    vocabulary: strings,
    summary: { type: String, default: "", trim: true },
    images: strings,
    exampleSentences: strings,
    collocations: strings,
    slug: { type: String, trim: true },
    category: { type: String, trim: true },
    draft: { type: Boolean },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date },
  },
  { collection: "topics" }
);

export const TopicModel =
  (mongoose.models.Topic as Model<TopicDocument> | undefined) ??
  mongoose.model<TopicDocument>("Topic", topicSchema);
