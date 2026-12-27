import Link from "next/link";
import { SISTER_PROJECTS, SITE_NAME } from "@/lib/constants";
import { hubPath } from "@/lib/paths";

type FooterLink = { label: string; href: string };

function Column({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-bold">{title}</h2>
      <ul className="space-y-2 text-sm text-muted">
        {links.map((link) => (
          <li key={link.href}>
            {link.href.startsWith("/") ? (
              <Link href={link.href} className="hover:text-accent hover:underline">
                {link.label}
              </Link>
            ) : (
              <a href={link.href} target="_blank" rel="noopener" className="hover:text-accent hover:underline">
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ languages }: { languages: { code: string; name: string }[] }) {
  return (
    <footer className="mt-20 border-t border-line bg-surface print:hidden">
      <div className="page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <Column
          title="Resources"
          links={[
            { label: "All conversation topics", href: "/topics" },
            { label: "All languages", href: "/languages" },
          ]}
        />
        <Column
          title="Languages"
          links={languages.map((language) => ({ label: language.name, href: hubPath(language.code) }))}
        />
        <Column
          title="Teaching tools"
          links={[
            { label: "Teaching tools", href: "/teaching-tools" },
            { label: "Question generator", href: "/teaching-tools/question-generator" },
          ]}
        />
        <Column
          title="ConvoMundo"
          links={[
            { label: "About", href: "/about" },
            { label: "Suggest a topic", href: "/work-with-us" },
          ]}
        />
      </div>

      <div className="page border-t border-line py-8 text-sm text-muted">
        <p className="mb-4">
          <span className="font-semibold text-ink">{SITE_NAME}</span> · Conversation topics and questions
          for language teachers and learners worldwide.
        </p>
        <p className="mb-6">
          Our other projects:{" "}
          {Object.values(SISTER_PROJECTS).map((project, index) => (
            <span key={project.url}>
              {index > 0 ? ", " : null}
              <a href={project.url} target="_blank" rel="noopener" className="link">
                {project.name}
              </a>
            </span>
          ))}
        </p>
        <div className="space-y-1 text-xs">
          <p>© {new Date().getFullYear()} AureyaTech Ltd. All rights reserved.</p>
          <p>Company No: 16885618 (Registered in England and Wales)</p>
          <p>Registered Address: 71-75 Shelton Street, London, Greater London, WC2H 9JQ, United Kingdom</p>
        </div>
      </div>
    </footer>
  );
}
