import { OwnerPage } from "../../../_kit/owner";
import { WallAdmin } from "../../_ui/WallAdmin";

export const metadata = { title: "Wall" };

export default function OwnerWallPage() {
  return (
    <OwnerPage
      title="Wall and notice"
      lede="You edit these yourself: mark a sector reset, set the next reset day and write the home page notice. Saved changes are live on the site at once."
    >
      <WallAdmin />
    </OwnerPage>
  );
}
