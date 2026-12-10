import type { Metadata } from "next";
import { OwnerPage } from "../../../_kit/owner";
import { SiteOverview } from "../../_ui/SiteOverview";

export const metadata: Metadata = { title: "Your site" };

export default function YourSitePage() {
  return (
    <OwnerPage
      title="Your site"
      lede="What an Essentials site gives you: five pages, a form that arrives as email, your route and hours. Nothing to log into or keep up."
    >
      <SiteOverview />
    </OwnerPage>
  );
}
