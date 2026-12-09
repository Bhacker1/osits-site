import type { Metadata } from "next";
import { site } from "@/content/site";
import { NotFoundContent } from "@/components/site/NotFoundContent";
import { SiteChrome } from "@/components/site/SiteChrome";

export const metadata: Metadata = {
  title: { absolute: `Page not found · ${site.shortName}` },
  robots: { index: false, follow: true },
};

/**
 * An address that matches no route renders here, outside every route group,
 * so this one brings the studio chrome with it.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
