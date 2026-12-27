import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { HelpForm } from "@/components/ui/help-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Suggest a Topic or Question",
  description: "Suggest a conversation topic or classroom questions to add to ConvoMundo.",
  path: "/work-with-us",
});

export default function WorkWithUsPage() {
  return (
    <div className="page">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Suggest a topic", path: "/work-with-us" }]} />
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Suggest a topic or question</h1>
        <p className="mt-3 mb-6 text-muted">
          If you would like to see a conversation topic on ConvoMundo, or have questions you use in class, send them
          here and we&apos;ll help get them onto the site.
        </p>
        <div className="panel p-6">
          <HelpForm />
        </div>
      </div>
    </div>
  );
}
