// Cuts long text at a word break, for meta descriptions and teasers.
export function excerpt(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;

  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  // Chinese has few or no spaces, so only break on one that is near the end.
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.]+$/, "")}…`;
}

// Lower case without accents, so that "citta" finds "città".
export function foldForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function firstSentences(text: string, count: number) {
  const clean = text.trim();
  const sentences = clean.match(/.+?(?:[.!?](?=\s|$)|[。！？]|$)/g);
  return sentences ? sentences.slice(0, count).join("").trim() : clean;
}

/** Days since 1970, for things that change daily. */
export const dayNumber = () => Math.floor(Date.now() / 86_400_000);

export function plural(count: number, word: string) {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}
