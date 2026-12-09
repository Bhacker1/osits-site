import type { Metadata } from "next";
import { site } from "@/content/site";
import { NotFoundContent } from "@/components/site/NotFoundContent";

export const metadata: Metadata = {
  title: { absolute: `Page not found · ${site.shortName}` },
  robots: { index: false, follow: true },
};

/** notFound() thrown by a studio page: the group layout already draws the chrome. */
export default function NotFound() {
  return <NotFoundContent />;
}
