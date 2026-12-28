export const SITE_NAME = "ConvoMundo";

// The bare domain redirects to www, so canonical links must use www even if the variable does not.
export const SITE_BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://www.convomundo.com"
).replace("//convomundo.com", "//www.convomundo.com");
export const SHARE_IMAGE = "/og.png";
export const FORMSPREE_FORM_ID = "maqblqao";

// Sister projects, linked from the footer and topic pages.
export const SISTER_PROJECTS = {
  lingjo: {
    name: "Lingjo",
    url: "https://www.lingjo.com",
    description: "Cambridge English exam practice from A1 to C2, with worksheets for teachers.",
  },
  linguaTrackr: {
    name: "LinguaTrackr",
    url: "https://linguatrackr.com",
    description: "A free tracker for logging language study time, including conversation practice.",
  },
};

