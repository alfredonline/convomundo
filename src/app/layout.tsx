import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@/app/globals.css";
import { AnalyticsEvents } from "@/components/layout/analytics-events";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getTopicIndex, languagesIn } from "@/lib/catalog";
import { SHARE_IMAGE, SITE_BASE_URL, SITE_NAME } from "@/lib/constants";

const description =
  "Conversation topics, questions, vocabulary and classroom tools for language teachers and learners.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_BASE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: { siteName: SITE_NAME, type: "website", title: SITE_NAME, description, images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", title: SITE_NAME, description, images: [SHARE_IMAGE] },
};

export const viewport: Viewport = { themeColor: "#20384b" };

// The header and footer still work if the database cannot be reached.
async function getNavLanguages() {
  try {
    return languagesIn(await getTopicIndex()).map(({ code, name }) => ({ code, name }));
  } catch (error) {
    console.error("Could not load languages for navigation", error);
    return [];
  }
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const languages = await getNavLanguages();

  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <div className="flex min-h-screen flex-col print:min-h-0">
          <Header languages={languages} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer languages={languages} />
        </div>
        <AnalyticsEvents />
      </body>
    </html>
  );
}
