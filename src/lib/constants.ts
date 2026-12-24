export const SITE_NAME = "ConvoMundo";

// The bare domain redirects to www, so canonical links must use www even if the variable does not.
export const SITE_BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://www.convomundo.com"
).replace("//convomundo.com", "//www.convomundo.com");
export const SHARE_IMAGE = "/og.png";
export const FORMSPREE_FORM_ID = "maqblqao";

export const VERIFIED_LANGUAGES = ["English", "Spanish"];

export const LANGUAGE_IMAGES: Record<string, string> = {
  English:
    "https://res.cloudinary.com/damqrrryq/image/upload/v1769680640/marcin-nowak-iXqTqC-f6jI-unsplash_khs38v.jpg",
  Spanish:
    "https://res.cloudinary.com/damqrrryq/image/upload/v1769680753/jorge-fernandez-salas-ChSZETOal-I-unsplash_2_qrj8r2.jpg",
  French:
    "https://res.cloudinary.com/damqrrryq/image/upload/v1769680687/chris-karidis-nnzkZNYWHaU-unsplash_lnc5al.jpg",
  Italian:
    "https://res.cloudinary.com/damqrrryq/image/upload/v1769680720/sergey-omelchenko-_D6ttEOqGgo-unsplash_dd0p1d.jpg",
  "Chinese (Simplified)":
    "https://res.cloudinary.com/damqrrryq/image/upload/v1769879332/hanson-lu-Q36BvLGdOAg-unsplash_agbvdl.jpg",
};

// Sister projects, linked from the footer, the home page and topic pages.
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
