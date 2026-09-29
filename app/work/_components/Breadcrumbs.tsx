import Link from "next/link";
import { toneClass } from "@/components/ui";

export type Crumb = { name: string; path: string };

/**
 * Visible breadcrumb for the /work/* pages, on the abyss surface just above
 * the PageHeader (PageHeader's label is a <p>, which can't hold a <nav>).
 * Pass the same items to lib/schema breadcrumbList() so the two never
 * disagree; the last item is the current page.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className={toneClass("abyss")}>
      <ol role="list" className="container-site label flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-5 text-fg-muted sm:pt-6">
        {items.map((c, i) => {
          const current = i === items.length - 1;
          return (
            <li key={c.path} className="inline-flex items-center gap-2.5">
              {current ? (
                <span aria-current="page" className="inline-flex min-h-6 items-center text-fg">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.path} className="link-quiet inline-flex min-h-6 items-center">
                    {c.name}
                  </Link>
                  <span aria-hidden="true" className="text-fg-subtle">
                    ›
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
