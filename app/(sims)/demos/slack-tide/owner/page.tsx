import { OwnerPage } from "../../_kit/owner";
import { FrontDesk } from "../_ui/FrontDesk";

export const metadata = { title: "Front desk" };

export default function FrontDeskPage() {
  return (
    <OwnerPage
      title="Front desk"
      lede="Who is expected today, whether their waiver is on file, and a button to check them in."
    >
      <FrontDesk />
    </OwnerPage>
  );
}
