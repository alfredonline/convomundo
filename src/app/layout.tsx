import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@/app/globals.css";
import { AnalyticsEvents } from "@/components/layout/analytics-events";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { categoriesIn, getLibrary, levelsIn } from "@/lib/catalog";
import { SHARE_IMAGE, SITE_BASE_URL, SITE_NAME } from "@/lib/constants";
import { Analytics } from "@vercel/analytics/next";

const description =
  "English conversation questions and speaking activities for learners, teachers and tutors.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_BASE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: { siteName: SITE_NAME, type: "website", title: SITE_NAME, description, images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: SITE_NAME, description, images: [SHARE_IMAGE] },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

// The header and footer still work if the database cannot be reached.
async function getNav() {
  try {
    const library = await getLibrary();
    return {
      categories: categoriesIn(library).map(({ slug, name, href }) => ({ slug, name, href })),
      levels: levelsIn(library)
        .filter((level) => level.available)
        .map(({ code, name }) => ({ code, name })),
    };
  } catch (error) {
    console.error("Could not load navigation", error);
    return { categories: [], levels: [] };
  }
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nav = await getNav();

  return (
    <html lang="en-GB">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <div className="flex min-h-screen flex-col print:min-h-0">
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer {...nav} />
        </div>
        <AnalyticsEvents />
        <Analytics />
      </body>
    </html>
  );
}
