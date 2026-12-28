import type { Level } from "@/lib/levels";
import type { Question } from "@/lib/questions";

export interface Topic {
  _id: string;
  title: string;
  summary?: string;
  language?: string;
  questions?: string[];
  vocabulary?: string[];
  images?: string[];
  exampleSentences?: string[];
  collocations?: string[];
  createdAt?: string;
  updatedAt?: string;
  slug?: string;
  category?: string;
}

/** What listings need. */
export interface TopicSummary {
  id: string;
  title: string;
  slug: string;
  path: string;
  category?: string;
  teaser: string;
  image?: string;
  questionCount: number;
  vocabularyCount: number;
  levels: Partial<Record<Level, number>>;
  createdAt?: string;
  updatedAt?: string;
}

export interface LibraryTopic extends TopicSummary {
  summary: string;
  questions: Question[];
  vocabulary: string[];
  exampleSentences: string[];
  collocations: string[];
}
