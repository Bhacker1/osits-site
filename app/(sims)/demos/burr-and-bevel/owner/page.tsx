import type { Metadata } from "next";
import { OwnerPage } from "../../_kit/owner";
import { Inbox } from "../_ui/Inbox";

export const metadata: Metadata = { title: "Requests" };

export default function RequestsPage() {
  return (
    <OwnerPage
      title="Requests"
      lede="Every request from your site arrives as an email like these: the list, the total, the stop and how to reply."
    >
      <Inbox />
    </OwnerPage>
  );
}
