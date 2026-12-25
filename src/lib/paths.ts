export function languagePath(language: string) {
  return language === "English" ? "/" : `/?lang=${encodeURIComponent(language)}`;
}

export function topicPath(language: string | undefined, id: string) {
  return `/topic/${encodeURIComponent(language ?? "English")}/${id}`;
}
