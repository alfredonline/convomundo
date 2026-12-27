export interface Language {
  /** URL segment, e.g. /es */
  code: string;
  /** Value stored on topics in the database */
  name: string;
  nativeName: string;
  htmlLang: string;
}

const KNOWN: Language[] = [
  { code: "en", name: "English", nativeName: "English", htmlLang: "en" },
  { code: "es", name: "Spanish", nativeName: "Español", htmlLang: "es" },
  { code: "fr", name: "French", nativeName: "Français", htmlLang: "fr" },
  { code: "it", name: "Italian", nativeName: "Italiano", htmlLang: "it" },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "简体中文", htmlLang: "zh-CN" },
];

/** A language added to the database still gets a working page before it is listed above. */
export function languageByName(name: string): Language {
  const known = KNOWN.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());
  if (known) return known;
  const code = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "other";
  return { code, name: name.trim(), nativeName: name.trim(), htmlLang: "" };
}

export function sortLanguages(a: Language, b: Language) {
  const rank = (language: Language) => {
    const index = KNOWN.findIndex((item) => item.code === language.code);
    return index === -1 ? KNOWN.length : index;
  };
  return rank(a) - rank(b) || a.name.localeCompare(b.name);
}
