// Sends usage events to Google Analytics if it is on the page, and does nothing otherwise.
// Never pass names, email addresses or anything else that identifies a person.
export type AnalyticsEvent =
  | "topic_search"
  | "topic_open"
  | "classroom_launch"
  | "lesson_create"
  | "lesson_share"
  | "print"
  | "generator_use";

type Gtag = (command: "event", name: string, params?: Record<string, string | number>) => void;

export function track(event: AnalyticsEvent, params?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  (window as Window & { gtag?: Gtag }).gtag?.("event", event, params);
}
