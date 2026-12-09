import { graph, org, person, website } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { EntryNote } from "./EntryNote";

/**
 * The studio's own chrome: skip link, floating header, <main>, footer, the
 * site-wide JSON-LD graph and the visit-source note. Every studio page gets
 * it from app/(site)/layout.tsx; the root 404 wraps itself in it because an
 * unmatched URL renders outside every route group.
 */
export function SiteChrome({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      {/* No tabIndex: the skip link's native #main jump moves the keyboard
          starting point on its own, and a focusable <main> would take focus
          on every click inside it. */}
      <main id="main">{children}</main>
      <SiteFooter />
      <JsonLd data={graph(org(), website(), person())} />
      <EntryNote />
    </>
  );
}
