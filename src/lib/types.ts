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

/** What listings need. The full text of a topic is only loaded on its own page. */
export interface TopicSummary {
  id: string;
  title: string;
  slug: string;
  path: string;
  languageCode: string;
  languageName: string;
  htmlLang: string;
  category?: string;
  teaser: string;
  image?: string;
  questionCount: number;
  vocabularyCount: number;
  exampleCount: number;
  collocationCount: number;
  createdAt?: string;
  updatedAt?: string;
  sampleQuestion?: string;
}
