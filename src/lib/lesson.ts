// A lesson is an ordered pick of a topic's questions, stored in the URL as ?qs=3.1.7
// (1-based positions), so it can be shared without accounts.

export function parseLesson(value: string | undefined, questionCount: number) {
  const picked = (value ?? "")
    .split(".")
    .map((part) => Number(part) - 1)
    .filter((index) => Number.isInteger(index) && index >= 0 && index < questionCount);
  return [...new Set(picked)];
}

export function serializeLesson(picked: number[]) {
  return picked.map((index) => index + 1).join(".");
}

const FOLLOW_UPS: Record<string, string[]> = {
  English: ["Why?", "Can you give an example?", "Has that always been true for you?", "Do you agree with your partner?", "What would change your mind?"],
  Spanish: ["¿Por qué?", "¿Puedes dar un ejemplo?", "¿Siempre ha sido así para ti?", "¿Estás de acuerdo con tu compañero?", "¿Qué te haría cambiar de opinión?"],
  French: ["Pourquoi ?", "Peux-tu donner un exemple ?", "Est-ce que ça a toujours été le cas pour toi ?", "Es-tu d’accord avec ton partenaire ?", "Qu’est-ce qui te ferait changer d’avis ?"],
  Italian: ["Perché?", "Puoi fare un esempio?", "È sempre stato così per te?", "Sei d’accordo con il tuo compagno?", "Che cosa ti farebbe cambiare idea?"],
  "Chinese (Simplified)": ["为什么？", "你能举个例子吗？", "你一直都是这么想的吗？", "你同意同伴的看法吗？", "什么会让你改变想法？"],
};

export function followUpsFor(language?: string) {
  return FOLLOW_UPS[language ?? ""] ?? FOLLOW_UPS.English;
}

const LANGUAGE_CODES: Record<string, string> = {
  English: "en",
  Spanish: "es",
  French: "fr",
  Italian: "it",
  "Chinese (Simplified)": "zh-CN",
};

export function languageCode(language?: string) {
  return LANGUAGE_CODES[language ?? ""];
}
