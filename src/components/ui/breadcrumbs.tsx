import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/ui/json-ld";
import { breadcrumbData } from "@/lib/seo";

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="py-4 text-sm text-muted print:hidden">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => (
          <li key={item.path} className="flex items-center gap-1">
            {index < items.length - 1 ? (
              <>
                <Link href={item.path} className="hover:text-accent hover:underline">
                  {item.name}
                </Link>
                <ChevronRight aria-hidden className="size-4" />
              </>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.name}
              </span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbData(items)} />
    </nav>
  );
}
