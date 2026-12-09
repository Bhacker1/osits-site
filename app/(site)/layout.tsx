import { SiteChrome } from "@/components/site/SiteChrome";

/** Every studio page: the floating header, <main> and the footer. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteChrome>{children}</SiteChrome>;
}
