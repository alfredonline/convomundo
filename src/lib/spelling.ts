// The database questions use some American spelling. It is changed for display only.
const RULES: [RegExp, string][] = [
  [/movie theater/gi, "cinema"],
  [/\bfavorite/gi, "favourite"],
  [/\bcolor/gi, "colour"],
  [/\bflavor/gi, "flavour"],
  [/\bbehavior/gi, "behaviour"],
  [/\blabor\b/gi, "labour"],
  [/\btheater/gi, "theatre"],
  [/\btravel(ed|ing|er|ers)\b/gi, "travell$1"],
  [/\borganiz(e|ed|es|ing|ation|ations)\b/gi, "organis$1"],
  [/\bprioritiz/gi, "prioritis"],
  [/\bminimiz/gi, "minimis"],
  [/\bpersonaliz/gi, "personalis"],
  [/\bglobaliz/gi, "globalis"],
  [/\burbaniz/gi, "urbanis"],
  [/\bciviliz/gi, "civilis"],
  [/\banalyz/gi, "analys"],
  [/\bpractic(ed|ing)\b/gi, "practis$1"],
  [/\bprograms\b/gi, "programmes"],
  [/\bmovie(s?)\b/gi, "film$1"],
  [/\bvacation/gi, "holiday"],
];

export function toBritish(text: string) {
  return RULES.reduce(
    (result, [pattern, replacement]) =>
      result.replace(pattern, (match: string, group?: string) => {
        const value = replacement.replace("$1", typeof group === "string" ? group : "");
        return match[0] === match[0].toUpperCase() ? value[0].toUpperCase() + value.slice(1) : value;
      }),
    text
  );
}
