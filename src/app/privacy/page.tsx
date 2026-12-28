import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What personal information ConvoMundo collects, why, who receives it and the rights you have.",
  path: "/privacy",
});

const SECTIONS: { title: string; paragraphs?: string[]; items?: string[] }[] = [
  {
    title: "Who we are",
    paragraphs: [
      "ConvoMundo is run by AureyaTech Ltd, a company registered in England and Wales (company number 16885618). We are the controller of the personal information described here.",
      "You can contact us by post at 71-75 Shelton Street, London, WC2H 9JQ, United Kingdom, or through the form on our Suggest a topic page.",
    ],
  },
  {
    title: "What we collect and why",
    paragraphs: ["You can use ConvoMundo without an account, and you do not have to give us your name."],
    items: [
      "Suggestion form: your email address and your message, so that we can consider your suggestion and reply. Both are needed to send the form. Please do not include information about your students or other people.",
      "Visitor statistics: we use Vercel Web Analytics to see which pages are used. It records the time, page address, referring site, approximate location, device type, operating system and browser. It uses no cookies, recognises a visit with a temporary code that is discarded after 24 hours, and gives us combined figures that do not identify you.",
      "Technical information: like any website, our hosting receives your IP address and browser details so that it can deliver pages and keep the site secure.",
    ],
  },
  {
    title: "Our lawful basis",
    paragraphs: [
      "We rely on our legitimate interests: answering the messages people send us, understanding which parts of the site are useful, and running the site securely.",
    ],
  },
  {
    title: "Cookies",
    paragraphs: [
      "ConvoMundo does not set cookies or save anything in your browser's storage. A question set that you share is held in the link itself.",
    ],
  },
  {
    title: "Who receives your information",
    paragraphs: ["We do not sell your information. These companies handle it so that the site can work:"],
    items: [
      "Vercel, which hosts the site and provides visitor statistics.",
      "Formspree, which receives the suggestion form and passes it to us.",
      "Unsplash and Cloudinary, which deliver pictures. Your browser connects to them directly, so they receive your IP address and browser details.",
    ],
  },
  {
    title: "Transfers outside the UK",
    paragraphs: [
      "Some of these companies process information in the United States and other countries. Where UK law requires it, transfers are covered by safeguards such as adequacy arrangements or standard contractual clauses. You can ask us for more information.",
    ],
  },
  {
    title: "How long we keep it",
    paragraphs: [
      "We keep suggestion messages for as long as we need them to deal with the suggestion and any follow-up, and then delete them. You can ask us to delete yours sooner. Our providers keep technical records according to their own retention periods.",
    ],
  },
  {
    title: "Your rights",
    paragraphs: [
      "You can ask for a copy of your information, ask us to correct or delete it, ask us to limit how we use it, or ask for it in a portable form where that right applies.",
      "You also have the right to object to our use of your information where we rely on legitimate interests.",
    ],
  },
  {
    title: "Complaints",
    paragraphs: [
      "If you are unhappy with how we have used your information, please tell us using the details above. We will acknowledge your complaint within 30 days, look into it and tell you the outcome.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="page">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Privacy", path: "/privacy" }]} />
      <div className="max-w-2xl pb-12">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Privacy policy</h1>
        <p className="mt-3 text-muted">Last updated 28 December 2026.</p>
        {SECTIONS.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-3">
                {text}
              </p>
            ))}
            {section.items ? (
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {section.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
        <p className="mt-3">
          You can also complain to the Information Commissioner&apos;s Office at{" "}
          <a href="https://ico.org.uk/make-a-complaint/" className="link">
            ico.org.uk
          </a>
          .
        </p>
      </div>
    </div>
  );
}
